# Calibration

The robot calibrates itself the first time it runs and stores the results in flash, so later starts skip straight to balancing.

## First Boot

Before powering on a freshly flashed robot:

*   **Lay it still.** The gyroscope offset is measured during the first second or two, and any movement spoils it.
*   **Switch the motor power on.** The wheel turns a little to align the encoder with the motor.

## Balance Angle

The robot then needs to learn the angle at which it balances.

1.  Stand the robot up on its edge. The motor starts after about half a second.
2.  Hold it where the motor switches direction (the current target angle) and let go.
3.  If it falls, stand it up again. Each fall moves the target angle away from the side it fell to. It usually takes only a few falls.
4.  Once it balances for 30 seconds in a row, it drops itself on purpose and saves the angle. The motor then stays off.
5.  Restart the robot. From now on it balances on the saved angle.

## Fine Adjustment

Whenever the robot balances, it keeps refining the target angle: every few seconds it nudges the angle against the direction the wheel has been drifting, more when the wheel spins faster. During the first calibration this is included in the saved angle; afterwards the adjustments are only kept until the robot is restarted.

## Recalibrating

To start over, erase the flash and flash the firmware again (see [Building & Flashing](./building)), for example:

```bash
picotool erase -f
picotool load -x build/release/triangle.uf2
```

This erases all stored calibration, so follow the [First Boot](#first-boot) steps again.
