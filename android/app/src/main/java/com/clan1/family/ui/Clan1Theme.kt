package com.clan1.family.ui

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

object Clan1Palette {
    val ParchmentBg = Color(0xFFF6F3EB)
    val CreamSurface = Color(0xFFFAF8F2)
    val CardWhite = Color(0xFFFFFFFF)
    val ForestPrimary = Color(0xFF1B4D2B)
    val ForestDeep = Color(0xFF143B20)
    val ForestMid = Color(0xFF2D6A4F)
    val LeafGreen = Color(0xFF4D9E3F)
    val SageTint = Color(0xFFE6EFE6)
    val SageBorder = Color(0xFFCFE0D0)
    val WalnutBrown = Color(0xFF6D4C41)
    val WarmTan = Color(0xFFEAE5D9)
    val WarmBorder = Color(0xFFE5E0D5)
    val CoralBlossom = Color(0xFFE76F51)
    val AmberGold = Color(0xFFD97706)
    val InkPrimary = Color(0xFF1B2A1E)
    val InkSecondary = Color(0xFF5C6B5E)
    val LiveEmerald = Color(0xFF10B981)
    val VerifiedBlue = Color(0xFF0EA5E9)
}

private val Clan1ColorScheme = lightColorScheme(
    primary = Clan1Palette.ForestPrimary,
    onPrimary = Color.White,
    primaryContainer = Clan1Palette.SageTint,
    onPrimaryContainer = Clan1Palette.ForestPrimary,
    secondary = Clan1Palette.WalnutBrown,
    onSecondary = Color.White,
    background = Clan1Palette.ParchmentBg,
    onBackground = Clan1Palette.InkPrimary,
    surface = Clan1Palette.CreamSurface,
    onSurface = Clan1Palette.InkPrimary,
    surfaceVariant = Clan1Palette.CardWhite,
    onSurfaceVariant = Clan1Palette.InkSecondary,
    outline = Clan1Palette.WarmBorder
)

@Composable
fun Clan1Theme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = Clan1ColorScheme,
        content = content
    )
}
