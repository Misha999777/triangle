//
// Created by Михайло Грошевий on 18/01/2025.
//

#pragma once

#include <pico/types.h>

#include "../controller/Storage.h"

struct IMUData {
    float angle;
    float angularVelocity;
};

class AngleSensor {
public:
    AngleSensor(Storage& storage);
    IMUData readData();
    bool isVertical();

private:
    float gyroOffset = 0;

    int accelX = 0;
    int accelY = 0;
    int accelZ = 0;
    float gyroZ = 0;

    float filteredAccelZ = 0;
    uint64_t previousTime = 0;
    IMUData data = {};

    bool readFrom(int address, uint8_t *buffer, int length);
    void readAccel();
    void readGyro();
    void calibrateGyro(Storage& storage);
};
