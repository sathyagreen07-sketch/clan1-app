package com.clan1.family.ui

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Eco
import androidx.compose.material.icons.rounded.Groups
import androidx.compose.material.icons.rounded.Public
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.clan1.family.model.Person
import kotlinx.coroutines.delay
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import kotlin.math.sin

@Composable
fun Clan1Wordmark(compact: Boolean = false) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Text(
            text = "C",
            fontFamily = FontFamily.Serif,
            fontWeight = FontWeight.Bold,
            fontSize = if (compact) 21.sp else 26.sp,
            color = Clan1Palette.ForestPrimary
        )
        Box(
            modifier = Modifier.size(if (compact) 22.dp else 28.dp),
            contentAlignment = Alignment.Center
        ) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                val w = size.width
                val h = size.height
                val trunk = Path().apply {
                    moveTo(w * 0.36f, h * 0.94f)
                    lineTo(w * 0.44f, h * 0.46f)
                    lineTo(w * 0.56f, h * 0.46f)
                    lineTo(w * 0.64f, h * 0.94f)
                    close()
                }
                drawPath(trunk, color = Clan1Palette.WalnutBrown)
                drawCircle(Clan1Palette.ForestMid, radius = w * 0.22f, center = Offset(w * 0.30f, h * 0.44f))
                drawCircle(Clan1Palette.LeafGreen, radius = w * 0.26f, center = Offset(w * 0.50f, h * 0.28f))
                drawCircle(Clan1Palette.ForestPrimary, radius = w * 0.22f, center = Offset(w * 0.70f, h * 0.44f))
            }
        }
        Text(
            text = "an1",
            fontFamily = FontFamily.Serif,
            fontWeight = FontWeight.Bold,
            fontSize = if (compact) 21.sp else 26.sp,
            color = Clan1Palette.ForestPrimary
        )
    }
}

@Composable
fun SwayingLeafAccent(size: Dp = 18.dp) {
    val inf = rememberInfiniteTransition(label = "leaf_sway")
    val angle by inf.animateFloat(
        initialValue = -7f,
        targetValue = 9f,
        animationSpec = infiniteRepeatable(
            animation = tween(2600, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "leaf_rot"
    )
    Icon(
        imageVector = Icons.Rounded.Eco,
        contentDescription = null,
        tint = Clan1Palette.LeafGreen,
        modifier = Modifier
            .size(size)
            .graphicsLayer { rotationZ = angle }
    )
}

@Composable
fun PersonAvatarBadge(
    person: Person,
    size: Dp = 44.dp,
    showBirthOrder: Boolean = false
) {
    Box(modifier = Modifier.size(size + 6.dp), contentAlignment = Alignment.Center) {
        Box(
            modifier = Modifier
                .size(size)
                .clip(CircleShape)
                .background(Color(person.avatarBgHex)),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = person.initials,
                color = Color.White,
                fontWeight = FontWeight.Bold,
                fontSize = (size.value * 0.34f).sp
            )
        }
        if (person.isVerified && size >= 34.dp) {
            Box(
                modifier = Modifier
                    .align(Alignment.BottomEnd)
                    .size(16.dp)
                    .clip(CircleShape)
                    .background(Clan1Palette.VerifiedBlue)
                    .padding(2.dp),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Rounded.Check,
                    contentDescription = "Verified",
                    tint = Color.White,
                    modifier = Modifier.size(11.dp)
                )
            }
        }
        if (showBirthOrder && person.birthOrder != null) {
            Box(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .size(16.dp)
                    .clip(CircleShape)
                    .background(Clan1Palette.ForestPrimary),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "${person.birthOrder}",
                    color = Color.White,
                    fontSize = 9.sp,
                    fontWeight = FontWeight.Bold
                )
            }
        }
    }
}

/**
 * Live Golden-Hour Family Tree Hero with continuous animations:
 * - Pulsing golden sunbeams & halo
 * - Drifting golden clouds & flying birds
 * - Rising glowing pollen motes
 * - Gently swaying oak canopy + family holding hands
 * - Live ticking clock pill & pulsing Live Family Tree badge
 */
@Composable
fun GoldenHourTreeHeroCard(
    memberCount: Int,
    countryCount: Int,
    circleCount: Int,
    onTapMembers: () -> Unit,
    onTapCountries: () -> Unit,
    onTapCircles: () -> Unit
) {
    val inf = rememberInfiniteTransition(label = "hero_live")
    val sunPulse by inf.animateFloat(
        initialValue = 0.85f,
        targetValue = 1.15f,
        animationSpec = infiniteRepeatable(tween(3400, easing = FastOutSlowInEasing), RepeatMode.Reverse),
        label = "sun"
    )
    val cloudDrift by inf.animateFloat(
        initialValue = -22f,
        targetValue = 22f,
        animationSpec = infiniteRepeatable(tween(9000, easing = FastOutSlowInEasing), RepeatMode.Reverse),
        label = "cloud"
    )
    val birdProgress by inf.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(tween(11000, easing = LinearEasing), RepeatMode.Restart),
        label = "birds"
    )
    val canopySway by inf.animateFloat(
        initialValue = -2.2f,
        targetValue = 2.4f,
        animationSpec = infiniteRepeatable(tween(4200, easing = FastOutSlowInEasing), RepeatMode.Reverse),
        label = "canopy"
    )
    val pollenPhase by inf.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(tween(5200, easing = LinearEasing), RepeatMode.Restart),
        label = "pollen"
    )

    var liveClock by remember { mutableStateOf("") }
    LaunchedEffect(Unit) {
        val fmt = SimpleDateFormat("hh:mm:ss a", Locale.getDefault())
        while (true) {
            liveClock = fmt.format(Date())
            delay(1000L)
        }
    }

    Surface(
        shape = RoundedCornerShape(26.dp),
        color = Clan1Palette.CreamSurface,
        border = BorderStroke(1.dp, Color(0xFFDFD8C8)),
        shadowElevation = 3.dp,
        modifier = Modifier.fillMaxWidth()
    ) {
        Column {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(198.dp)
            ) {
                Canvas(modifier = Modifier.fillMaxSize()) {
                    val w = size.width
                    val h = size.height

                    // Golden sunrise radial sky
                    drawRect(
                        brush = Brush.radialGradient(
                            colors = listOf(
                                Color(0xFFFFF8CC),
                                Color(0xFFFDE08D),
                                Color(0xFFDCE7B8),
                                Color(0xFFBFD8C1)
                            ),
                            center = Offset(w * 0.5f, h * 0.65f),
                            radius = w * 0.72f
                        )
                    )

                    // Drifting golden clouds
                    drawOval(
                        color = Color.White.copy(alpha = 0.68f),
                        topLeft = Offset(w * 0.14f + cloudDrift, h * 0.15f),
                        size = Size(w * 0.18f, 22f)
                    )
                    drawOval(
                        color = Color.White.copy(alpha = 0.62f),
                        topLeft = Offset(w * 0.68f - cloudDrift, h * 0.20f),
                        size = Size(w * 0.20f, 24f)
                    )

                    // Pulsing sun halo & sunbeams
                    drawCircle(
                        color = Color(0xFFFFF7C2).copy(alpha = 0.58f),
                        radius = w * 0.17f * sunPulse,
                        center = Offset(w * 0.5f, h * 0.62f)
                    )

                    // Flying birds
                    val bx = -40f + birdProgress * (w + 80f)
                    val by = h * 0.26f + sin(birdProgress * 6.28f) * 14f
                    val birdAlpha = when {
                        birdProgress < 0.12f -> birdProgress / 0.12f
                        birdProgress > 0.88f -> (1f - birdProgress) / 0.12f
                        else -> 0.85f
                    }
                    listOf(0f to 0f, 26f to -14f, 48f to 6f).forEach { (dx, dy) ->
                        val p = Path().apply {
                            moveTo(bx + dx - 10f, by + dy)
                            quadraticTo(bx + dx - 4f, by + dy - 9f, bx + dx, by + dy)
                            quadraticTo(bx + dx + 4f, by + dy - 9f, bx + dx + 10f, by + dy)
                        }
                        drawPath(p, color = Color(0xFF3B4F28).copy(alpha = birdAlpha), style = Stroke(3.2f, cap = StrokeCap.Round))
                    }

                    // Meadow foreground
                    val meadow = Path().apply {
                        moveTo(0f, h * 0.72f)
                        quadraticTo(w * 0.5f, h * 0.63f, w, h * 0.71f)
                        lineTo(w, h)
                        lineTo(0f, h)
                        close()
                    }
                    drawPath(
                        meadow,
                        brush = Brush.verticalGradient(
                            colors = listOf(Color(0xFF7C9A47), Color(0xFF26401B)),
                            startY = h * 0.65f,
                            endY = h
                        )
                    )

                    // Centered Grand Oak Tree with swaying canopy
                    val cx = w * 0.5f
                    val baseY = h * 0.76f
                    val trunk = Path().apply {
                        moveTo(cx - 18f, baseY)
                        lineTo(cx - 10f, baseY - 72f)
                        lineTo(cx - 40f, baseY - 102f)
                        lineTo(cx - 30f, baseY - 110f)
                        lineTo(cx - 5f, baseY - 82f)
                        lineTo(cx + 5f, baseY - 82f)
                        lineTo(cx + 30f, baseY - 110f)
                        lineTo(cx + 40f, baseY - 102f)
                        lineTo(cx + 10f, baseY - 72f)
                        lineTo(cx + 18f, baseY)
                        close()
                    }
                    drawPath(trunk, color = Color(0xFF46321E))

                    rotate(degrees = canopySway, pivot = Offset(cx, baseY - 90f)) {
                        drawOval(Color(0xFF3C5E28), topLeft = Offset(cx - 110f, baseY - 155f), size = Size(220f, 84f))
                        drawOval(Color(0xFF527C34), topLeft = Offset(cx - 125f, baseY - 140f), size = Size(130f, 64f))
                        drawOval(Color(0xFF4A7230), topLeft = Offset(cx - 5f, baseY - 140f), size = Size(130f, 64f))
                        drawOval(Color(0xFF6F9A3D), topLeft = Offset(cx - 75f, baseY - 168f), size = Size(150f, 64f))
                    }

                    // Family silhouettes holding hands under tree
                    val xs = listOf(-130f, -98f, -66f, -38f, 38f, 66f, 98f, 130f)
                    xs.forEachIndexed { idx, offset ->
                        val px = cx + offset
                        val isChild = idx == 2 || idx == 5
                        val r = if (isChild) 6.5f else 8f
                        val bodyH = if (isChild) 30f else 42f
                        val headY = baseY - bodyH
                        drawCircle(Color(0xFF1E2C1A), radius = r, center = Offset(px, headY))
                        drawRoundRect(
                            color = Color(0xFF1E2C1A),
                            topLeft = Offset(px - r, headY + r + 2f),
                            size = Size(r * 2f, bodyH),
                            cornerRadius = androidx.compose.ui.geometry.CornerRadius(6f, 6f)
                        )
                    }

                    // Floating golden pollen & glowing motes
                    for (i in 0 until 10) {
                        val cyc = (pollenPhase + i * 0.17f) % 1f
                        val px = w * (0.1f + (i * 0.085f)) + sin(cyc * 6.28f + i) * 14f
                        val py = h * (0.88f - cyc * 0.72f)
                        val alpha = (sin(cyc * Math.PI).toFloat()).coerceIn(0f, 1f) * 0.85f
                        drawCircle(
                            color = (if (i % 3 == 0) Color(0xFFA3E635) else Color(0xFFFDE68A)).copy(alpha = alpha),
                            radius = if (i % 2 == 0) 5f else 3.5f,
                            center = Offset(px, py)
                        )
                    }
                }

                // Top-left Live Clock + Top-right Live Tree Badge
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(10.dp),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Surface(
                        shape = CircleShape,
                        color = Color.White.copy(alpha = 0.88f),
                        border = BorderStroke(1.dp, Clan1Palette.SageBorder)
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 9.dp, vertical = 4.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(5.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size((7f * sunPulse).dp)
                                    .clip(CircleShape)
                                    .background(Clan1Palette.LiveEmerald)
                            )
                            Text(
                                text = liveClock,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                color = Clan1Palette.ForestPrimary
                            )
                        }
                    }

                    Surface(
                        shape = CircleShape,
                        color = Color.White.copy(alpha = 0.88f),
                        border = BorderStroke(1.dp, Clan1Palette.SageBorder)
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 9.dp, vertical = 4.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(5.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(7.dp)
                                    .clip(CircleShape)
                                    .background(Clan1Palette.AmberGold)
                            )
                            Text(
                                text = "Living Family Tree",
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                color = Clan1Palette.ForestPrimary
                            )
                        }
                    }
                }
            }

            // 3 Stat Cards
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp)
                    .offset(y = (-18).dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                HeroStatBox(
                    icon = Icons.Rounded.Groups,
                    value = "$memberCount",
                    label = "Family Members",
                    onClick = onTapMembers,
                    modifier = Modifier.weight(1f)
                )
                HeroStatBox(
                    icon = Icons.Rounded.Public,
                    value = "$countryCount",
                    label = "Countries",
                    onClick = onTapCountries,
                    modifier = Modifier.weight(1f)
                )
                HeroStatBox(
                    icon = Icons.Rounded.AutoAwesome,
                    value = "$circleCount",
                    label = "Family Circles",
                    onClick = onTapCircles,
                    modifier = Modifier.weight(1f)
                )
            }
        }
    }
}

@Composable
private fun HeroStatBox(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    value: String,
    label: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = Color.White.copy(alpha = 0.96f),
        border = BorderStroke(1.dp, Clan1Palette.WarmBorder),
        shadowElevation = 2.dp,
        modifier = modifier.clickable(onClick = onClick)
    ) {
        Column(
            modifier = Modifier.padding(vertical = 9.dp, horizontal = 6.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(3.dp)
        ) {
            Box(
                modifier = Modifier
                    .size(26.dp)
                    .clip(CircleShape)
                    .background(Clan1Palette.SageTint),
                contentAlignment = Alignment.Center
            ) {
                Icon(icon, contentDescription = null, tint = Clan1Palette.ForestPrimary, modifier = Modifier.size(15.dp))
            }
            Text(value, fontSize = 19.sp, fontWeight = FontWeight.Bold, color = Clan1Palette.InkPrimary)
            Text(label, fontSize = 9.5.sp, fontWeight = FontWeight.SemiBold, color = Clan1Palette.InkSecondary, maxLines = 1, overflow = TextOverflow.Ellipsis)
        }
    }
}

@Composable
fun EarthTreeGlobeBanner(onExplore: (() -> Unit)? = null) {
    val inf = rememberInfiniteTransition(label = "globe")
    val drift by inf.animateFloat(
        initialValue = -4f,
        targetValue = 4f,
        animationSpec = infiniteRepeatable(tween(3400, easing = FastOutSlowInEasing), RepeatMode.Reverse),
        label = "globe_drift"
    )
    Surface(
        shape = RoundedCornerShape(24.dp),
        color = Clan1Palette.CreamSurface,
        border = BorderStroke(1.dp, Clan1Palette.WarmBorder),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier.padding(14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Canvas(modifier = Modifier.size(76.dp)) {
                val w = size.width
                val h = size.height
                val trunk = Path().apply {
                    moveTo(w * 0.42f, h * 0.68f)
                    lineTo(w * 0.34f, h * 0.94f)
                    lineTo(w * 0.66f, h * 0.94f)
                    lineTo(w * 0.58f, h * 0.68f)
                    close()
                }
                drawPath(trunk, color = Clan1Palette.WalnutBrown)
                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(Color(0xFF60A5FA), Color(0xFF2563EB), Color(0xFF1E3A8A)),
                        center = Offset(w * 0.4f, h * 0.38f),
                        radius = w * 0.38f
                    ),
                    radius = w * 0.30f,
                    center = Offset(w * 0.50f, h * 0.46f)
                )
                drawOval(
                    color = Color(0xFF65A30D),
                    topLeft = Offset(w * 0.34f + drift, h * 0.34f),
                    size = Size(w * 0.24f, h * 0.22f)
                )
                drawOval(
                    color = Clan1Palette.LeafGreen,
                    topLeft = Offset(w * 0.32f, h * 0.08f),
                    size = Size(w * 0.22f, h * 0.12f)
                )
                drawOval(
                    color = Color(0xFF65A30D),
                    topLeft = Offset(w * 0.48f, h * 0.08f),
                    size = Size(w * 0.22f, h * 0.12f)
                )
            }
            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                Text(
                    text = "The world is one family.",
                    fontFamily = FontFamily.Serif,
                    fontWeight = FontWeight.Bold,
                    fontSize = 17.sp,
                    color = Clan1Palette.InkPrimary
                )
                Text(
                    text = "Discover connections across the globe and grow your living clan.",
                    fontSize = 12.sp,
                    color = Clan1Palette.InkSecondary
                )
                if (onExplore != null) {
                    Spacer(Modifier.height(2.dp))
                    Surface(
                        shape = CircleShape,
                        color = Clan1Palette.ForestPrimary,
                        modifier = Modifier.clickable(onClick = onExplore)
                    ) {
                        Text(
                            text = "Explore Connections",
                            color = Color.White,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 7.dp)
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun MessagesBranchHeader() {
    val inf = rememberInfiniteTransition(label = "twig")
    val sway by inf.animateFloat(
        initialValue = -1.5f,
        targetValue = 1.5f,
        animationSpec = infiniteRepeatable(tween(4200, easing = FastOutSlowInEasing), RepeatMode.Reverse),
        label = "twig_sway"
    )
    Canvas(
        modifier = Modifier
            .fillMaxWidth()
            .height(28.dp)
            .graphicsLayer { rotationZ = sway }
    ) {
        val twig = Path().apply {
            moveTo(size.width, size.height * 0.35f)
            quadraticTo(size.width * 0.5f, size.height * 0.72f, 20f, size.height * 0.45f)
        }
        drawPath(twig, color = Clan1Palette.WalnutBrown, style = Stroke(width = 4f, cap = StrokeCap.Round))
        for (i in 0..7) {
            val lx = size.width * (0.12f + i * 0.11f)
            val ly = if (i % 2 == 0) size.height * 0.25f else size.height * 0.55f
            drawOval(
                color = if (i % 2 == 0) Clan1Palette.LeafGreen else Clan1Palette.ForestMid,
                topLeft = Offset(lx, ly),
                size = Size(22f, 10f)
            )
        }
    }
}
