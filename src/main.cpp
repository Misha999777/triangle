//
// Created by Михайло Грошевий on 18/01/2025.
//

#include <pico/stdio.h>
#include <pico/time.h>

#include "hardware/Driver.h"
#include "hardware/MotorSensor.h"
#include "hardware/Motor.h"
#include "hardware/AngleSensor.h"

#include "controller/Controller.h"
#include "controller/Storage.h"

#define LOOP_PERIOD_US 2000

int main() {
    stdio_init_all();

    Storage* storage = new Storage();
    AngleSensor* angleSensor = new AngleSensor(*storage);
    Controller* controller = new Controller(*storage, LOOP_PERIOD_US);
    MotorSensor* motorSensor = new MotorSensor();
    Driver* driver = new Driver();
    static Motor* motor = new Motor(*motorSensor, *driver, *storage);

    driver->enableCycleInterrupt<[] {
        motor->loop();
    }>();

    absolute_time_t nextLoop = get_absolute_time();
    while (true) {
        nextLoop = delayed_by_us(nextLoop, LOOP_PERIOD_US);

        IMUData data = angleSensor->readData();
        float shaftVelocity = motorSensor->getVelocity();
        bool isVertical = angleSensor->isVertical();

        float torque = controller->loop(shaftVelocity, data, isVertical);
        motor->setTorque(torque);

        if (absolute_time_diff_us(get_absolute_time(), nextLoop) <= 0) {
            nextLoop = get_absolute_time();
        } else {
            sleep_until(nextLoop);
        }
    }
}
