package com.softcard.design

import androidx.compose.animation.core.CubicBezierEasing

/**
 * 柔和卡片 · 表现层（Expressive Tier）安卓映射。
 *
 * 与根目录 expressive-tokens.css 的 --ex-* 数值一一对应，默认层 DSMotion（3 曲线 5 时长）保持不变。
 * 由 scripts/check-expressive.mjs 校验时长、曲线与错峰间隔一致；改动 expressive-tokens.css 时同步本文件。
 *
 * 来源：
 * - 曲线与时长：本仓库表现层令牌（Ease Out Expo / Ease In Out Cubic / DawnUI shared spring）。
 * - 弹簧参数：Stringers（MIT）motion/elastic-quantity-stepper（response 0.42 / damping 0.68）与
 *   motion/wallet-stack-card-peek（叠卡 response 0.50 / zeta 0.85），只取参数，不引入 SwiftUI / Expo 依赖。
 */
object DSExpressMotion {
    // 五档时长（ms），对应 --ex-dur-*
    const val tap = 120
    const val step = 240
    const val scene = 480
    const val hero = 760
    const val cinematic = 1200

    // 错峰延迟间隔（ms），不是时长档，对应 --ex-stagger
    const val stagger = 70

    // 三条曲线，对应 --ex-ease-*
    val easeGlide = CubicBezierEasing(0.16f, 1f, 0.3f, 1f)
    val easeSweep = CubicBezierEasing(0.65f, 0f, 0.35f, 1f)
    val easePop = CubicBezierEasing(0.34f, 1.56f, 0.64f, 1f)
}

/**
 * 表现层弹簧参数（Stringers MIT，只取数值）。
 * 仅在单次落位 / 松手回弹使用；不要用于常驻循环动画。
 */
object DSExpressSpring {
    // Elastic Quantity Stepper：Spring(response: 0.42, dampingFraction: 0.68)
    const val response = 0.42f
    const val dampingRatio = 0.68f

    // Wallet Stack Card Peek：叠卡回弹 response 0.50 / zeta 0.85
    const val stackResponse = 0.50f
    const val stackDampingRatio = 0.85f
}
