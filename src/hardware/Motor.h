//
// Created by Михайло Грошевий on 18/01/2025.
//

#pragma once

#include "MotorSensor.h"
#include "Driver.h"
#include "../controller/Storage.h"

class Motor {
public:
    Motor(MotorSensor& motorSensor, Driver& driver, Storage& storage);
    void loop();
    void setTorque(float newTorque);

private:
    void calibrate(Storage& storage);
    float electricalAngle();
    void setPhaseVoltage(float voltage, float angle);

    MotorSensor& motorSensor;
    Driver& driver;

    float zeroElectricAngle = 0;
    int sensorDirection = 1;
    volatile float torque = 0;
};
