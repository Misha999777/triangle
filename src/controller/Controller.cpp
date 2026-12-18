//
// Created by Михайло Грошевий on 18/01/2025.
//

#include "Controller.h"

#include <algorithm>
#include <cmath>

#define K1                             10.0f
#define K2                             0.3f
#define K3                             0.1f

#define MAXIMUM_VOLTAGE                5.0f

#define ERROR_MAXIMUM_ANGLE_DIFFERENCE 15
#define ERROR_RELEASE_TIMEOUT          50

#define MINIMUM_TARGET_ANGLE           80.0f
#define MAXIMUM_TARGET_ANGLE           100.0f

#define CALIBRATION_STAND_TIME         3000
#define CALIBRATION_FALL_STEP          2.0f
#define CALIBRATION_MINIMUM_FALL_STEP  0.25f

#define ANGLE_ADJUSTMENT_PERIOD        500
#define ANGLE_ADJUSTMENT_GAIN          0.005f

Controller::Controller(Storage& storage) : storage(storage) {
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
    bool wasRunning = uprightCounter > ERROR_RELEASE_TIMEOUT;

    if (isVertical && std::abs(error) < ERROR_MAXIMUM_ANGLE_DIFFERENCE) {
        uprightCounter++;
    } else {
        uprightCounter = 0;
    }

    int standTime = std::max(uprightCounter - ERROR_RELEASE_TIMEOUT, 0);
    return {standTime, wasRunning && standTime == 0};
}

void Controller::calibrateTargetAngle(float error, int standTime, bool hasFallen) {
    if (standTime == CALIBRATION_STAND_TIME) {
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
    bool isPeriodStart = standTime % ANGLE_ADJUSTMENT_PERIOD == 1;
    bool isPeriodEnd = standTime % ANGLE_ADJUSTMENT_PERIOD == 0;

    if (isPeriodStart) {
        velocitySum = 0;
    }

    velocitySum += shaftVelocity;

    if (isPeriodEnd) {
        float adjustment = ANGLE_ADJUSTMENT_GAIN * velocitySum / ANGLE_ADJUSTMENT_PERIOD;
        targetAngle = std::clamp(targetAngle - adjustment, MINIMUM_TARGET_ANGLE, MAXIMUM_TARGET_ANGLE);
    }
}

float Controller::computeTorque(float angle, float velocity, float shaftVelocity) {
    float u = K1 * angle + K2 * velocity + K3 * shaftVelocity;
    return std::clamp(u, -MAXIMUM_VOLTAGE, MAXIMUM_VOLTAGE);
}
