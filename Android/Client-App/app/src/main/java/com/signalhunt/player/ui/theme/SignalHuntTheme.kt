package com.signalhunt.player.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

private val SignalHuntColors = darkColorScheme(
    primary = Color(0xFF7CC7FF),
    onPrimary = Color(0xFF04111C),
    primaryContainer = Color(0xFF13273A),
    onPrimaryContainer = Color(0xFFD2EEFF),
    secondary = Color(0xFF8FA7BF),
    onSecondary = Color(0xFF09131D),
    secondaryContainer = Color(0xFF1B2A39),
    onSecondaryContainer = Color(0xFFD4E0EB),
    tertiary = Color(0xFF9BE0C8),
    onTertiary = Color(0xFF061912),
    background = Color(0xFF0B0F14),
    onBackground = Color(0xFFF3F6FA),
    surface = Color(0xFF11161D),
    onSurface = Color(0xFFF3F6FA),
    surfaceVariant = Color(0xFF171D25),
    onSurfaceVariant = Color(0xFFA6B0BB),
    outline = Color(0xFF33404E),
)

private val SignalHuntTypography = Typography(
    headlineLarge = TextStyle(
        fontSize = 34.sp,
        lineHeight = 38.sp,
        fontWeight = FontWeight.ExtraBold,
        letterSpacing = (-0.4).sp,
    ),
    headlineMedium = TextStyle(
        fontSize = 28.sp,
        lineHeight = 32.sp,
        fontWeight = FontWeight.Bold,
        letterSpacing = (-0.3).sp,
    ),
    titleLarge = TextStyle(
        fontSize = 20.sp,
        lineHeight = 24.sp,
        fontWeight = FontWeight.SemiBold,
    ),
    bodyLarge = TextStyle(
        fontSize = 16.sp,
        lineHeight = 23.sp,
        fontWeight = FontWeight.Medium,
    ),
    bodyMedium = TextStyle(
        fontSize = 14.sp,
        lineHeight = 20.sp,
        fontWeight = FontWeight.Medium,
    ),
    labelLarge = TextStyle(
        fontSize = 15.sp,
        lineHeight = 20.sp,
        fontWeight = FontWeight.SemiBold,
    ),
)

private val SignalHuntShapes = Shapes(
    extraSmall = androidx.compose.foundation.shape.RoundedCornerShape(4.dp),
    small = androidx.compose.foundation.shape.RoundedCornerShape(6.dp),
    medium = androidx.compose.foundation.shape.RoundedCornerShape(8.dp),
    large = androidx.compose.foundation.shape.RoundedCornerShape(10.dp),
    extraLarge = androidx.compose.foundation.shape.RoundedCornerShape(12.dp),
)

@Composable
fun SignalHuntTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit,
) {
    val colors = SignalHuntColors
    MaterialTheme(
        colorScheme = colors,
        typography = SignalHuntTypography,
        shapes = SignalHuntShapes,
        content = content,
    )
}
