function getSceneMetrics() {
  const img = images.bg;
  if (!img) {
    return { drawX: 0, drawY: 0, drawW: W, drawH: H, groundY: H * 0.775 };
  }
  const isLandscape = W >= H;
  const scale = isLandscape
    ? Math.max(W / img.width, H / img.height)
    : Math.min(W / img.width, H / img.height);

  const drawW = img.width * scale;
  const drawH = img.height * scale;
  const drawX = (W - drawW) * 0.5;
  const drawY = (H - drawH) * 0.5;
  const groundY = drawY + drawH * 0.775;
  return { drawX, drawY, drawW, drawH, groundY };
}

function drawHeart(x, y, size, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, size * 0.3);
  ctx.bezierCurveTo(-size * 0.5, -size * 0.3, -size, size * 0.1, 0, size * 0.85);
  ctx.bezierCurveTo(size, size * 0.1, size * 0.5, -size * 0.3, 0, size * 0.3);
  ctx.fill();
  ctx.restore();
}

function wrapTextLines(text, maxWidth) {
  const paragraphs = text.split('\n');
  const lines = [];
  for (const paragraph of paragraphs) {
    if (paragraph === '') {
      lines.push('');
      continue;
    }
    const words = paragraph.split(' ');
    let currentLine = '';
    for (const word of words) {
      const testLine = currentLine ? currentLine + ' ' + word : word;
      if (ctx.measureText(testLine).width <= maxWidth) {
        currentLine = testLine;
      } else {
        if (currentLine) lines.push(currentLine);
        currentLine = word;
      }
    }
    lines.push(currentLine);
  }
  return lines;
}

function drawSpeechBubble(x, y, visibleLength, fullText) {
  ctx.save();
  const fontSize = Math.max(12, Math.min(15, W / 27));
  ctx.font = `bold ${fontSize}px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif`;
  const paddingX = 14;
  const paddingY = 10;
  const lineHeight = fontSize * 1.38;
  const margin = 10;
  const maxBoxW = Math.min(340, W - margin * 2);
  const maxTextW = maxBoxW - paddingX * 2;

  const wrappedLines = wrapTextLines(fullText, maxTextW);
  let longestLineW = 0;
  for (const line of wrappedLines) {
    const w = ctx.measureText(line).width;
    if (w > longestLineW) longestLineW = w;
  }

  const boxW = Math.min(maxBoxW, Math.max(60, longestLineW + paddingX * 2));
  const boxH = wrappedLines.length * lineHeight + paddingY * 2;

  let boxX = x - boxW / 2;
  boxX = Math.max(margin, Math.min(W - boxW - margin, boxX));
  const boxY = Math.max(margin, y - boxH);
  const radius = 12;

  const tailX = Math.max(boxX + 16, Math.min(boxX + boxW - 16, x));

  ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;

  ctx.fillStyle = '#fffdf9';
  ctx.strokeStyle = '#f2b5c4';
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, radius);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.stroke();

  ctx.fillStyle = '#fffdf9';
  ctx.beginPath();
  ctx.moveTo(tailX - 7, boxY + boxH - 1);
  ctx.lineTo(tailX + 7, boxY + boxH - 1);
  ctx.lineTo(tailX, boxY + boxH + 9);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#f2b5c4';
  ctx.beginPath();
  ctx.moveTo(tailX - 7, boxY + boxH);
  ctx.lineTo(tailX, boxY + boxH + 9);
  ctx.lineTo(tailX + 7, boxY + boxH);
  ctx.stroke();

  ctx.fillStyle = '#4a3f46';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  let remainingChars = visibleLength;
  wrappedLines.forEach((line, index) => {
    if (remainingChars <= 0) return;
    const slice = line.slice(0, remainingChars);
    const lineY = boxY + paddingY + lineHeight * (index + 0.5);
    ctx.fillText(slice, boxX + paddingX, lineY);
    remainingChars -= line.length + 1;
  });

  ctx.restore();
}

function render() {
  ctx.clearRect(0, 0, W, H);
  const { drawX, drawY, drawW, drawH, groundY } = getSceneMetrics();

  if (images.bg) {
    ctx.drawImage(images.bg, drawX, drawY, drawW, drawH);
  }

  const charHeight = drawH * 0.20;

  const gx = drawX + drawW * state.girlX;
  const girlBob = Math.sin(state.idleTimer * 3.0) * (charHeight * 0.015);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.beginPath();
  ctx.ellipse(gx, groundY + 2, charHeight * 0.22, charHeight * 0.04, 0, 0, Math.PI * 2);
  ctx.fill();

  let activeGirlImg = images.sisyBack;
  let scaleAdjust = 1.0;
  let offsetY = 0;
  let girlDir = 1; // 1 = direção original, -1 = espelhado horizontalmente

  if (state.girlPose === 'left' && images.sisyLeft) {
    activeGirlImg = images.sisyLeft;
    girlDir = -1; // Inverte apenas quando estiver na pose 'left'
  } else if (state.girlPose === 'cake' && images.sisyCake) {
    activeGirlImg = images.sisyCake;
    scaleAdjust = 0.94;
    offsetY = -charHeight * 0.05;
    girlDir = -1; // <-- Adicione isso TAMBÉM se a imagem do bolo estiver virada para o lado errado!
  }

  if (activeGirlImg) {
    const aspect = activeGirlImg.width / activeGirlImg.height;
    const gh = charHeight * scaleAdjust;
    const gw = gh * aspect;
    ctx.save();
    ctx.translate(gx, groundY + (charHeight * 0.025) + offsetY + girlBob);
    ctx.scale(girlDir, 1);
    ctx.drawImage(activeGirlImg, -gw / 2, -gh, gw, gh);
    ctx.restore();
  }

  const bx = drawX + drawW * state.boyX;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
  ctx.beginPath();
  ctx.ellipse(bx, groundY + 2, charHeight * 0.23, charHeight * 0.04, 0, 0, Math.PI * 2);
  ctx.fill();

  let activeBoyImg = images.boyIdle;
  let stepBounce = Math.sin(state.idleTimer * 2.8) * (charHeight * 0.008);

  if (state.delivered) {
    activeBoyImg = images.boyNoCake || images.boyIdle;
    stepBounce = Math.sin(state.idleTimer * 2.8) * (charHeight * 0.008);
  } else if (state.walking) {
    const walkFrames = [
      images.boyWalk1 || images.boyIdle,
      images.boyIdle,
      images.boyWalk2 || images.boyIdle,
      images.boyIdle
    ];
    const frameIndex = Math.floor(state.walkTimer) % walkFrames.length;
    activeBoyImg = walkFrames[frameIndex];
    stepBounce = (frameIndex % 2 === 0) ? (charHeight * 0.022) : 0;
  }

  const bh = charHeight * 1.02;

  if (activeBoyImg) {
    const aspect = activeBoyImg.width / activeBoyImg.height;
    const bw = bh * aspect;
    ctx.save();
    ctx.translate(bx, groundY + (charHeight * 0.03) - stepBounce);
    ctx.scale(state.boyDir, 1);
    ctx.drawImage(activeBoyImg, -bw / 2, -bh, bw, bh);
    ctx.restore();
  }

  if (state.bubbleActive && FALAS_BALAO.length > 0) {
    const fullText = FALAS_BALAO[state.bubbleIndex] || "";
    drawSpeechBubble(bx, groundY - bh - 12 - stepBounce, state.typedChars, fullText);
  }

  for (const p of state.particles) {
    if (p.isHeart) {
      drawHeart(p.x, p.y, p.size, p.color, Math.max(0, p.life));
    } else {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
      ctx.restore();
    }
  }

  if (loadErrors.length > 0) {
    const boxW = Math.min(460, W - 32);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.fillRect(16, 16, boxW, 32 + loadErrors.length * 22);
    ctx.fillStyle = '#ff8fa3';
    ctx.font = '14px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('Arquivo(s) não encontrado(s):', 26, 38);
    loadErrors.forEach((err, idx) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillText('- ' + err, 26, 60 + idx * 20);
    });
  }
}
