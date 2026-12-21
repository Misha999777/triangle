# Software Architecture

The software is structured into modular components. Everything runs on core 0 of the RP2350.

## Scheduling

Two loops share core 0. The motor loop runs from an interrupt and preempts the balance loop.

*   **Motor loop (24 kHz)**: Runs from the PWM interrupt, once per PWM period, at the highest interrupt priority. It reads the absolute angle from the `MotorSensor` over SPI at 8 MHz, runs the Field Oriented Control (FOC) in `Motor` and writes the new duty cycles to the `Driver`. The PWM is center-aligned, and new duty cycles take effect at the start of the next period.
*   **Balance loop (500 Hz)**: Runs in `main` every 2 ms. It reads the MPU6050 over I2C at 400 kHz via `AngleSensor`, computes the torque (`u = K1*angle + K2*gyro + K3*motor_speed`) in `Controller` and passes it to the motor loop.

| Loop    | Rate   | Time per run | Core load |
| ------- | ------ | ------------ | --------- |
| Motor   | 24 kHz | ~10 µs       | ~25%      |
| Balance | 500 Hz | ~0.3 ms      | ~15%      |

Saving calibration to flash briefly disables interrupts, which pauses the motor loop. It only happens while the motor is off.

## Timing

*   **IMU filtering**: The MPU6050's built-in low-pass filter is set to about 94 Hz (around 3 ms of delay). The complementary filter that fuses gyro and accelerometer uses a 0.49 s time constant, computed from the measured time between readings, so it behaves the same at any loop rate.
*   **Controller timers**: The stand-up delay (0.5 s), the calibration stand time (30 s) and the angle adjustment period (5 s) are defined in milliseconds and converted to loop counts from the loop period.

## Directory Structure

*   **`src/main.cpp`**: The entry point. Initializes hardware, attaches the motor loop to the PWM interrupt and runs the balance loop.
*   **`src/hardware/`**:
    *   `AngleSensor`: Handles MPU6050 communication, data fusion (Complementary filter), and calibration.
    *   `Motor`: Implements the FOC algorithm, controlling the 3-phase voltage to generate torque.
    *   `MotorSensor`: Reads absolute angle from the SPI magnetic encoder.
    *   `Driver`: Generates 3-phase PWM signals at 24 kHz and calls the motor loop from the PWM interrupt.
*   **`src/controller/`**:
    *   `Controller`: Implements the state-feedback controller logic to calculate torque and adjust `targetAngle`.
    *   `Storage`: Saves/Restores calibration data to flash memory.
