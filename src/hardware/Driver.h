//
// Created by Михайло Грошевий on 18/01/2025.
//

#pragma once

#include <hardware/irq.h>
#include <hardware/pwm.h>

class Driver {
public:
    Driver();
    void writeDutyCycle(float dutyCycleA, float dutyCycleB, float dutyCycleC);

    template <irq_handler_t callback>
    void enableCycleInterrupt() {
        enableCycleInterrupt([] {
            pwm_hw->intr = pwm_get_irq0_status_mask();
            callback();
        });
    }

private:
    struct Phase {
        int slice;
        int channel;
        int wrap;
    };

    void enableCycleInterrupt(irq_handler_t handler);

    Phase setupPWM(int pin);
    void writeDutyCycle(const Phase& phase, float dutyCycle);

    Phase phases[3] = {};
};
