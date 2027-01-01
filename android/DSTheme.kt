package design.softcard

import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * 柔和卡片 · Android 令牌（Jetpack Compose）
 *
 * 数值唯一来源是仓库根目录 tokens.css；本文件只是它的 Kotlin 映射。
 * 改 tokens.css 后同步本文件，并运行 `node scripts/check-android.mjs` 校验。
 *
 * 用法：
 *   val c = dsColors()
 *   Surface(shape = RoundedCornerShape(DSRadius.lg), color = c.surface) { ... }
 *   Text("页面名", style = DSType.display, color = c.ink)
 *
 * Android 4+ WebView 壳项目见 references/android.md，不必直接使用本文件。
 */

interface DSColors {
    val bg: Color
    val bgSoft: Color
    val surface: Color
    val surfaceMuted: Color
    val line: Color
    val lineStrong: Color
    val ink: Color
    val ink2: Color
    val ink3: Color
    val primary: Color
    val primary2: Color
    val primaryStrong: Color
    val primarySoft: Color
    val onPrimary: Color
    val gold: Color
    val goldInk: Color
    val warn: Color
    val warnInk: Color
    val info: Color
    val focus: Color
    val heat0: Color
    val heat1: Color
    val heat2: Color
    val heat3: Color
    val heat4: Color
    val alertSoft: Color
    val alertInk: Color
    val knob: Color
    val overlay: Color
}

object DSColorLight : DSColors {
    override val bg = Color(0xFFF4F6F5)
    override val bgSoft = Color(0xFFECF1EE)
    override val surface = Color(0xFFFFFFFF)
    override val surfaceMuted = Color(0xFFF2F5F3)
    override val line = Color(0xFFE6ECE8)
    override val lineStrong = Color(0xFFD2DBD6)
    override val ink = Color(0xFF151916)
    override val ink2 = Color(0xFF4B574F)
    override val ink3 = Color(0xFF67736C)
    override val primary = Color(0xFF3E7CB1)
    override val primary2 = Color(0xFF7FA9D1)
    override val primaryStrong = Color(0xFF2A5D8F)
    override val primarySoft = Color(0xFFE3EDF6)
    override val onPrimary = Color(0xFFFFFFFF)
    override val gold = Color(0xFFC69B52)
    override val goldInk = Color(0xFF82612B)
    override val warn = Color(0xFFC9715B)
    override val warnInk = Color(0xFFA34B35)
    override val info = Color(0xFF3E6F82)
    override val focus = Color(0xFF2A5D8F)
    override val heat0 = Color(0xFFEEF1F4)
    override val heat1 = Color(0xFFD7E4EF)
    override val heat2 = Color(0xFFB3CCE2)
    override val heat3 = Color(0xFF7FA9D1)
    override val heat4 = Color(0xFF2A5D8F)
    override val alertSoft = Color(0xFFF4DFD9)
    override val alertInk = Color(0xFFA34B35)
    override val knob = Color(0xFFFFFFFF)
    override val overlay = Color(0x6110141A) // rgba(16,20,26,.38)
}

object DSColorDark : DSColors {
    override val bg = Color(0xFF0F1210)
    override val bgSoft = Color(0xFF141816)
    override val surface = Color(0xFF1A1E1C)
    override val surfaceMuted = Color(0xFF232825)
    override val line = Color(0xFF2A302D)
    override val lineStrong = Color(0xFF363E3A)
    override val ink = Color(0xFFF0F2F1)
    override val ink2 = Color(0xFFA7B2AC)
    override val ink3 = Color(0xFF8B9690)
    override val primary = Color(0xFF8CBCDF)
    override val primary2 = Color(0xFFA9CFE9)
    override val primaryStrong = Color(0xFF8CBCDF)
    override val primarySoft = Color(0xFF1C2C3A)
    override val onPrimary = Color(0xFF0A1420)
    override val gold = Color(0xFFD8B475)
    override val goldInk = Color(0xFFD8B475)
    override val warn = Color(0xFFE08B76)
    override val warnInk = Color(0xFFE08B76)
    override val info = Color(0xFF82BCCD)
    override val focus = Color(0xFFA9CFE9)
    override val heat0 = Color(0xFF20242A)
    override val heat1 = Color(0xFF263442)
    override val heat2 = Color(0xFF2E4860)
    override val heat3 = Color(0xFF3E6C95)
    override val heat4 = Color(0xFF8CBCDF)
    override val alertSoft = Color(0xFF4C312C)
    override val alertInk = Color(0xFFE89A86)
    override val knob = Color(0xFFFFFFFF)
    override val overlay = Color(0x8C000000) // rgba(0,0,0,.55)
}

@Composable
fun dsColors(): DSColors = if (isSystemInDarkTheme()) DSColorDark else DSColorLight

object DSSpace {
    val space4 = 4.dp
    val space8 = 8.dp
    val space12 = 12.dp
    val space16 = 16.dp
    val space20 = 20.dp
    val space24 = 24.dp
    val space32 = 32.dp
    val space40 = 40.dp
    val contentMax = 520.dp
    val gutter = 16.dp
    val tapMin = 44.dp
    val rowMin = 48.dp
}

object DSRadius {
    val sm = 12.dp
    val md = 16.dp
    val lg = 28.dp
    val full = 999.dp
}

object DSType {
    val display = TextStyle(fontSize = 38.sp, lineHeight = 43.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = (-0.76).sp)
    val title = TextStyle(fontSize = 28.sp, lineHeight = 34.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = (-0.42).sp)
    val page = TextStyle(fontSize = 23.sp, lineHeight = 28.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = (-0.35).sp)
    val h2 = TextStyle(fontSize = 17.sp, lineHeight = 24.sp, fontWeight = FontWeight.ExtraBold)
    val body = TextStyle(fontSize = 15.sp, lineHeight = 24.sp, fontWeight = FontWeight.Normal)
    val sm = TextStyle(fontSize = 13.sp, lineHeight = 20.sp, fontWeight = FontWeight.Normal)
    val caption = TextStyle(fontSize = 12.sp, lineHeight = 18.sp, fontWeight = FontWeight.Normal)
    val micro = TextStyle(fontSize = 11.sp, lineHeight = 16.sp, fontWeight = FontWeight.SemiBold, letterSpacing = 0.22.sp)
}

object DSMotion {
    // 毫秒，与 --ui-dur-* 对应（Fluent 2 命名档 / M3 时长档）
    const val press = 100
    const val fast = 200
    const val base = 300
    const val slow = 400
    const val enter = 500

    // 与 --ui-ease-* 对应；用法：tween(DSMotion.base, easing = DSMotion.easeStandard)
    val easeStandard = CubicBezierEasing(0f, 0f, 0f, 1f) // Fluent 2 curveDecelerateMid = M3 StandardDecelerate
    val easeEmphasized = CubicBezierEasing(0.05f, 0.7f, 0.1f, 1f) // M3 EmphasizedDecelerate
    val easeSpring = CubicBezierEasing(0.5f, 0.75f, 0.75f, 1.25f) // Open Props --ease-elastic-out-1
}
