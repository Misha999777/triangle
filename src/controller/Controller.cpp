//
// Created by Михайло Грошевий on 18/01/2025.
//

#include "Controller.h"

#include <algorithm>
#include <cmath>

#define K1                             1.0f
#define K2                             0.03f
#define K3                             0.01f
#define GAIN_SCALE                     10.0f

#define MAXIMUM_VOLTAGE                5.0f

#define ERROR_MAXIMUM_ANGLE_DIFFERENCE 15
#define ERROR_RELEASE_TIMEOUT_MS       500

#define MINIMUM_TARGET_ANGLE           80.0f
#define MAXIMUM_TARGET_ANGLE           100.0f

#define CALIBRATION_STAND_TIME_MS      30000
#define CALIBRATION_FALL_STEP          2.0f
#define CALIBRATION_MINIMUM_FALL_STEP  0.25f

#define ANGLE_ADJUSTMENT_PERIOD_MS     5000
#define ANGLE_ADJUSTMENT_GAIN          0.005f

namespace {
    int toLoops(int millis, int loopPeriodMicros) {
        return millis * 1000 / loopPeriodMicros;
    }
}

Controller::Controller(Storage& storage, int loopPeriodMicros) :
    storage(storage),
    releaseTimeout(toLoops(ERROR_RELEASE_TIMEOUT_MS, loopPeriodMicros)),
    calibrationStandTime(toLoops(CALIBRATION_STAND_TIME_MS, loopPeriodMicros)),
    adjustmentPeriod(toLoops(ANGLE_ADJUSTMENT_PERIOD_MS, loopPeriodMicros)) {
    targetAngle = storage.read(Storage::Slot::TARGET_ANGLE);

    isCalibrating = !(targetAngle >= MINIMUM_TARGET_ANGLE && targetAngle <= MAXIMUM_TARGET_ANGLE);
    if (isCalibrating) {
        targetAngle = (MINIMUM_TARGET_ANGLE + MAXIMUM_TARGET_ANGLE) / 2.0f;
    }
}

float Controller::loop(float shaftVelocity, IMUData data, bool isVertical) {
    if (isCalibrating && isCalibrationFinished) {
        storage.write(Storage::Slot::TARGET_ANGLE, targetAngle);
        storage.save();
        isCalibrating = false;
    }

    auto [angle, angularVelocity] = data;
    float error = angle - targetAngle;

    auto [standTime, hasFallen] = updateStandState(error, isVertical);

    if (isCalibrating) {
        calibrateTargetAngle(error, standTime, hasFallen);
    }

    if (standTime > 0 && !isCalibrationFinished) {
        adjustTargetAngle(shaftVelocity, standTime);
        return computeTorque(error, angularVelocity, shaftVelocity);
    }

    return 0;
}

Controller::StandState Controller::updateStandState(float error, bool isVertical) {
    bool wasRunning = uprightCounter > releaseTimeout;

    if (isVertical && std::abs(error) < ERROR_MAXIMUM_ANGLE_DIFFERENCE) {
        uprightCounter++;
    } else {
        uprightCounter = 0;
    }

    int standTime = std::max(uprightCounter - releaseTimeout, 0);
    return {standTime, wasRunning && standTime == 0};
}

void Controller::calibrateTargetAngle(float error, int standTime, bool hasFallen) {
    if (standTime == calibrationStandTime) {
        isCalibrationFinished = true;
    }

    if (hasFallen) {
        bool shouldDecrease = error > 0;
        bool wasDecreasing = fallStep < 0;

        if (fallStep == 0) {
            fallStep = shouldDecrease ? -CALIBRATION_FALL_STEP : CALIBRATION_FALL_STEP;
        } else if (shouldDecrease != wasDecreasing) {
            float halvedStep = std::max(std::fabsf(fallStep) / 2, CALIBRATION_MINIMUM_FALL_STEP);
            fallStep = std::copysign(halvedStep, -fallStep);
        }

        targetAngle = std::clamp(targetAngle + fallStep, MINIMUM_TARGET_ANGLE, MAXIMUM_TARGET_ANGLE);
    }
}

void Controller::adjustTargetAngle(float shaftVelocity, int standTime) {
    bool isPeriodStart = standTime % adjustmentPeriod == 1;
    bool isPeriodEnd = standTime % adjustmentPeriod == 0;

    if (isPeriodStart) {
        velocitySum = 0;
    }

    velocitySum += shaftVelocity;

    if (isPeriodEnd) {
        float adjustment = ANGLE_ADJUSTMENT_GAIN * velocitySum / adjustmentPeriod;
        targetAngle = std::clamp(targetAngle - adjustment, MINIMUM_TARGET_ANGLE, MAXIMUM_TARGET_ANGLE);
    }
}

float Controller::computeTorque(float angle, float velocity, float shaftVelocity) {
    float u = GAIN_SCALE * (K1 * angle + K2 * velocity + K3 * shaftVelocity);
    return std::clamp(u, -MAXIMUM_VOLTAGE, MAXIMUM_VOLTAGE);
}
