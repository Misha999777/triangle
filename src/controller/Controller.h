//
// Created by Михайло Грошевий on 18/01/2025.
//

#pragma once

#include "Storage.h"
#include "../hardware/AngleSensor.h"

class Controller {
public:
    Controller(Storage& storage, int loopPeriodMicros);
    float loop(float shaftVelocity, IMUData data, bool isVertical);

private:
    struct StandState {
        int standTime;
        bool hasFallen;
    };

    StandState updateStandState(float error, bool isVertical);
    void calibrateTargetAngle(float error, int standTime, bool hasFallen);
    void adjustTargetAngle(float shaftVelocity, int standTime);
    float computeTorque(float angle, float velocity, float shaftVelocity);

    Storage& storage;

    const int releaseTimeout;
    const int calibrationStandTime;
    const int adjustmentPeriod;

    int uprightCounter = 0;
    float velocitySum = 0;
    float fallStep = 0;
    float targetAngle = 0;

    bool isCalibrating = false;
    bool isCalibrationFinished = false;
};
