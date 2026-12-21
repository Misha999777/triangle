//
// Created by Михайло Грошевий on 18/01/2025.
//

#include "AngleSensor.h"

#include <cstdio>
#include <cmath>

#include <hardware/gpio.h>
#include <hardware/i2c.h>
#include <pico/time.h>

#define PINS_I2C_SDA               26
#define PINS_I2C_SCL               27

#define I2C_SPEED                  400000

#define RADIANS_TO_DEGREES         (180.0f / (float) M_PI)
#define MICROS_TO_SECONDS          1e-6f

#define MPU6050                    0x68
#define PWR_MGMT                   0x6B
#define CONFIG                     0x1A
#define DLPF_CONFIG                2
#define ACCEL_DATA                 0x3B
#define GYRO_DATA                  0x47

#define GYRO_DIVIDER               131.0f
#define CALIBRATION_SAMPLES        512
#define VERTICAL_THRESHOLD         10000

#define ANGLE_FILTER_TIME_CONSTANT    0.49f
#define VERTICAL_FILTER_TIME_CONSTANT 0.09f

AngleSensor::AngleSensor(Storage& storage) {
    i2c_init(i2c1, I2C_SPEED);
    gpio_set_function(PINS_I2C_SDA, GPIO_FUNC_I2C);
    gpio_set_function(PINS_I2C_SCL, GPIO_FUNC_I2C);
    gpio_pull_up(PINS_I2C_SDA);
    gpio_pull_up(PINS_I2C_SCL);

    uint8_t powerBuffer[2] = {PWR_MGMT, 0};
    i2c_write_blocking(i2c1, MPU6050, powerBuffer, 2, false);
    sleep_ms(100);

    uint8_t configBuffer[2] = {CONFIG, DLPF_CONFIG};
    i2c_write_blocking(i2c1, MPU6050, configBuffer, 2, false);
    sleep_ms(10);

    calibrateGyro(storage);

    readAccel();
    filteredAccelZ = accelZ;
    data.angle = std::atan2((float) accelY, (float) -accelX) * RADIANS_TO_DEGREES;
    previousTime = time_us_64();
}

IMUData AngleSensor::readData() {
    readAccel();
    readGyro();

    uint64_t currentTime = time_us_64();
    float elapsedSeconds = (currentTime - previousTime) * MICROS_TO_SECONDS;
    previousTime = currentTime;

    float accelAngle = std::atan2((float) accelY, (float) -accelX) * RADIANS_TO_DEGREES;
    float gyroAngle = data.angle + gyroZ * elapsedSeconds;
    float gyroWeight = ANGLE_FILTER_TIME_CONSTANT / (ANGLE_FILTER_TIME_CONSTANT + elapsedSeconds);

    data.angularVelocity = gyroZ;
    data.angle = gyroAngle * gyroWeight + accelAngle * (1.0f - gyroWeight);

    float verticalWeight = elapsedSeconds / (VERTICAL_FILTER_TIME_CONSTANT + elapsedSeconds);
    filteredAccelZ += (accelZ - filteredAccelZ) * verticalWeight;

    return data;
}

bool AngleSensor::isVertical() {
    return std::abs(filteredAccelZ) < VERTICAL_THRESHOLD;
}

void AngleSensor::calibrateGyro(Storage& storage) {
    float storedOffset = storage.read(Storage::Slot::GYRO_OFFSET);
    if (!std::isnan(storedOffset)) {
        printf("Found gyro value: %f\n", storedOffset);
        gyroOffset = storedOffset;
        return;
    }

    gyroOffset = 0;
    float sum = 0;
    for (int i = 0; i < CALIBRATION_SAMPLES; i++) {
        readGyro();
        sum += gyroZ;
        sleep_ms(3);
    }
    gyroOffset = sum / CALIBRATION_SAMPLES;

    storage.write(Storage::Slot::GYRO_OFFSET, gyroOffset);
    storage.save();
    printf("Written gyro value: %f\n", gyroOffset);
}

void AngleSensor::readAccel() {
    uint8_t buffer[6];
    if (!readFrom(ACCEL_DATA, buffer, 6)) {
        return;
    }

    accelX = (int16_t)((buffer[0] << 8) | buffer[1]);
    accelY = (int16_t)((buffer[2] << 8) | buffer[3]);
    accelZ = (int16_t)((buffer[4] << 8) | buffer[5]);
}

void AngleSensor::readGyro() {
    uint8_t buffer[2];
    if (!readFrom(GYRO_DATA, buffer, 2)) {
        return;
    }

    int rawGyroZ = (int16_t)((buffer[0] << 8) | buffer[1]);
    gyroZ = rawGyroZ / GYRO_DIVIDER - gyroOffset;
}

bool AngleSensor::readFrom(int address, uint8_t *buffer, int length) {
    uint8_t reg = address;
    return i2c_write_blocking(i2c1, MPU6050, &reg, 1, true) == 1 &&
           i2c_read_blocking(i2c1, MPU6050, buffer, length, false) == length;
}
