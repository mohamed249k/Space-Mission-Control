/* ==========================================================================
   SPACE MISSION CONTROL - INTERACTIVE HUDS & CONTROLS (ARABIC)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    // ----------------------------------------------------------------------
    // Audio Synthesizer Module (Web Audio API)
    // ----------------------------------------------------------------------
    let audioCtx = null;
    let engineOsc = null;
    let engineGain = null;

    function initAudio() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    // Play basic UI beep tone
    function playBeep(freq = 600, duration = 0.08, type = "sine", volume = 0.1) {
        try {
            initAudio();
            if (audioCtx.state === "suspended") audioCtx.resume();
            
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            osc.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
            osc.type = type;
            
            gainNode.gain.setValueAtTime(volume, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + duration);
            
            osc.start(audioCtx.currentTime);
            osc.stop(audioCtx.currentTime + duration);
        } catch (e) {
            console.warn("Audio Context error:", e);
        }
    }

    // Play dual tone (e.g. Success, Alert)
    function playToneSequence(tones, delayBetween = 0.1) {
        tones.forEach((tone, index) => {
            setTimeout(() => {
                playBeep(tone.freq, tone.dur, tone.type, tone.vol);
            }, index * delayBetween * 1000);
        });
    }

    // Start simulating rocket engine deep rumble
    function startEngineRumble() {
        try {
            initAudio();
            if (audioCtx.state === "suspended") audioCtx.resume();

            if (engineOsc) return; // already running

            engineOsc = audioCtx.createOscillator();
            engineGain = audioCtx.createGain();
            
            // Low pass filter to make it rumble
            const filter = audioCtx.createBiquadFilter();
            filter.type = "lowpass";
            filter.frequency.setValueAtTime(100, audioCtx.currentTime);

            engineOsc.connect(filter);
            filter.connect(engineGain);
            engineGain.connect(audioCtx.destination);

            engineOsc.type = "sawtooth";
            engineOsc.frequency.setValueAtTime(45, audioCtx.currentTime); // very low freq
            
            engineGain.gain.setValueAtTime(0, audioCtx.currentTime);
            engineOsc.start(audioCtx.currentTime);
        } catch (e) {
            console.warn("Engine sound setup failure:", e);
        }
    }

    // Set rocket rumble intensity
    function setEngineVolume(vol, pitch = 45) {
        if (engineGain && audioCtx) {
            engineGain.gain.linearRampToValueAtTime(vol * 0.15, audioCtx.currentTime + 0.1);
            engineOsc.frequency.linearRampToValueAtTime(pitch, audioCtx.currentTime + 0.1);
        }
    }

    // Stop rocket engine sounds
    function stopEngineRumble() {
        if (engineOsc) {
            try {
                engineOsc.stop();
                engineOsc.disconnect();
                engineGain.disconnect();
            } catch (e) {}
            engineOsc = null;
            engineGain = null;
        }
    }

    // ----------------------------------------------------------------------
    // Space Background Stars Simulation (Canvas)
    // ----------------------------------------------------------------------
    const bgCanvas = document.getElementById("space-bg-canvas");
    const bgCtx = bgCanvas.getContext("2d");
    let stars = [];
    let speedMultiplier = 1;

    function resizeCanvas() {
        bgCanvas.width = window.innerWidth;
        bgCanvas.height = window.innerHeight;
        initStars();
    }

    function initStars() {
        stars = [];
        const count = Math.floor((bgCanvas.width * bgCanvas.height) / 3000);
        for (let i = 0; i < count; i++) {
            stars.push({
                x: Math.random() * bgCanvas.width,
                y: Math.random() * bgCanvas.height,
                radius: Math.random() * 1.5,
                alpha: Math.random(),
                speed: Math.random() * 0.15 + 0.05
            });
        }
    }

    function drawStars() {
        bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
        
        // Dark space wash
        bgCtx.fillStyle = "#020208";
        bgCtx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);

        // Nebula glows
        const grad = bgCtx.createRadialGradient(
            bgCanvas.width * 0.7, bgCanvas.height * 0.3, 10,
            bgCanvas.width * 0.7, bgCanvas.height * 0.3, bgCanvas.width * 0.4
        );
        grad.addColorStop(0, "rgba(189, 0, 255, 0.06)");
        grad.addColorStop(1, "transparent");
        bgCtx.fillStyle = grad;
        bgCtx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);

        // Draw and update stars
        stars.forEach(star => {
            bgCtx.beginPath();
            bgCtx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
            bgCtx.fillStyle = `rgba(0, 240, 255, ${star.alpha})`;
            bgCtx.fill();

            // Star travel motion
            star.x -= star.speed * speedMultiplier;
            if (star.x < 0) {
                star.x = bgCanvas.width;
                star.y = Math.random() * bgCanvas.height;
            }

            // Twinkle
            star.alpha += (Math.random() - 0.5) * 0.04;
            if (star.alpha < 0) star.alpha = 0;
            if (star.alpha > 1) star.alpha = 1;
        });

        requestAnimationFrame(drawStars);
    }

    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();
    drawStars();

    // ----------------------------------------------------------------------
    // Biometric Security Boot Screen
    // ----------------------------------------------------------------------
    const bootScreen = document.getElementById("boot-screen");
    const mainDashboard = document.getElementById("main-dashboard");
    const startScanBtn = document.getElementById("start-scan-btn");
    const scannerStatus = document.getElementById("scanner-status-text");
    const bootLogs = document.getElementById("boot-logs");
    const biometricContainer = document.querySelector(".biometric-scanner-container");

    const bootSequences = [
        "جاري قراءة خطوط الهوية الرقمية الحيوية...",
        "تم استيراد البصمة الكمومية المشفرة.",
        "جاري فك تشفير شيفرة الحمض النووي (DNA)...",
        "تطابق سمات البصمة: ٩٩.٩٩٪ (مطابقة مؤكدة)",
        "ترحيب: تم التعرف على هوية رئيس العمليات العقيد خالد منصور.",
        "بروتوكول تفويض القيادة: نشط.",
        "تحميل واجهة قمرة مركز التحكم والقيادة..."
    ];

    startScanBtn.addEventListener("click", () => {
        initAudio();
        playBeep(440, 0.1, "triangle");
        
        startScanBtn.disabled = true;
        biometricContainer.classList.add("scanning");
        scannerStatus.textContent = "جاري مسح البصمة الحيوية...";
        scannerStatus.style.color = "var(--cyan-glow)";

        let delay = 300;
        bootSequences.forEach((text, index) => {
            setTimeout(() => {
                const log = document.createElement("div");
                log.className = "log-line text-cyan";
                log.textContent = `> ${text}`;
                bootLogs.appendChild(log);
                bootLogs.scrollTop = bootLogs.scrollHeight;
                playBeep(800 + (index * 60), 0.04, "sine", 0.08);

                // Scanning complete transition
                if (index === bootSequences.length - 1) {
                    setTimeout(() => {
                        playToneSequence([
                            { freq: 523.25, dur: 0.15, type: "sine", vol: 0.15 },
                            { freq: 659.25, dur: 0.25, type: "sine", vol: 0.15 }
                        ], 0.12);
                        
                        scannerStatus.textContent = "تم التصريح بالدخول! أهلاً بك قائد خالد.";
                        scannerStatus.style.color = "var(--accent-green)";

                        setTimeout(() => {
                            bootScreen.style.opacity = 0;
                            bootScreen.style.visibility = "hidden";
                            mainDashboard.classList.remove("hidden-initial");
                            
                            // Initialize dashboard tasks once loaded
                            startTelemetryUpdates();
                            writeTerminalLine("تم تفعيل مركز القيادة والتحكم الفضائي الموحد بنجاح.", "success");
                            writeTerminalLine("قناة الاتصال بالأقمار الفضائية: نشطة ومؤمنة.", "info");
                        }, 1200);

                    }, 800);
                }
            }, delay);
            delay += 600 + Math.random() * 400;
        });
    });

    // ----------------------------------------------------------------------
    // Stardate / Futuristic Clock
    // ----------------------------------------------------------------------
    const utcClock = document.getElementById("utc-clock");
    const stardateEl = document.getElementById("stardate");
    const footerSync = document.getElementById("footer-sync-time");

    function updateClock() {
        const now = new Date();
        
        // UTC Time
        const hrs = String(now.getUTCHours()).padStart(2, '0');
        const mins = String(now.getUTCMinutes()).padStart(2, '0');
        const secs = String(now.getUTCSeconds()).padStart(2, '0');
        utcClock.textContent = `${hrs}:${mins}:${secs}`;

        // Millisecond clock for sync
        const ms = String(now.getUTCMilliseconds()).padStart(3, '0');
        footerSync.textContent = `${hrs}.${mins}.${secs}.${ms}`;

        // Stardate calculation: Year + day-of-year + fraction of day
        const startOfYear = new Date(now.getFullYear(), 0, 0);
        const diff = now - startOfYear;
        const oneDay = 1000 * 60 * 60 * 24;
        const dayOfYear = Math.floor(diff / oneDay);
        
        const secondsInDay = (now.getHours() * 3600) + (now.getMinutes() * 60) + now.getSeconds();
        const dayFraction = Math.floor((secondsInDay / 86400) * 100);

        stardateEl.textContent = `${now.getFullYear()}.${dayOfYear}.${dayFraction}`;
    }
    
    setInterval(updateClock, 30); // frequent updates for millisecond ticks

    // ----------------------------------------------------------------------
    // Dynamic Canvas Radar & Orbit Tracker
    // ----------------------------------------------------------------------
    const radarCanvas = document.getElementById("radar-canvas");
    const radarCtx = radarCanvas.getContext("2d");
    let sweepAngle = 0;
    
    // Satellites data mapping
    const sats = [
        { name: "مسبار الأمل-٢", dist: 50, speed: 0.005, angle: 0, color: "var(--cyan-glow)", size: 4, label: "HOPE-2" },
        { name: "سند-٤ (استطلاع)", dist: 75, speed: 0.008, angle: Math.PI / 2, color: "var(--purple-glow)", size: 4.5, label: "SANAD-4" },
        { name: "العرب-سهم (صاروخ)", dist: 0, speed: 0.012, angle: 0, color: "var(--accent-green)", size: 5, label: "ARAB-ARROW", active: false }
    ];

    function drawRadar() {
        const width = radarCanvas.width = radarCanvas.parentElement.clientWidth;
        const height = radarCanvas.height = radarCanvas.parentElement.clientHeight;
        const cx = width / 2;
        const cy = height / 2;
        const maxRadius = Math.min(width, height) / 2 - 10;

        // Background grid circles
        radarCtx.strokeStyle = "rgba(0, 240, 255, 0.12)";
        radarCtx.lineWidth = 1;
        
        for (let r = maxRadius / 4; r <= maxRadius; r += maxRadius / 4) {
            radarCtx.beginPath();
            radarCtx.arc(cx, cy, r, 0, Math.PI * 2);
            radarCtx.stroke();
        }

        // Radar axis lines
        radarCtx.beginPath();
        radarCtx.moveTo(cx - maxRadius, cy);
        radarCtx.lineTo(cx + maxRadius, cy);
        radarCtx.moveTo(cx, cy - maxRadius);
        radarCtx.lineTo(cx, cy + maxRadius);
        radarCtx.stroke();

        // Earth center sphere
        const earthGrad = radarCtx.createRadialGradient(cx, cy, 2, cx, cy, 14);
        earthGrad.addColorStop(0, "#00f0ff");
        earthGrad.addColorStop(0.7, "#bd00ff");
        earthGrad.addColorStop(1, "transparent");
        radarCtx.fillStyle = earthGrad;
        radarCtx.beginPath();
        radarCtx.arc(cx, cy, 14, 0, Math.PI * 2);
        radarCtx.fill();

        // Rotate & draw sweep line
        sweepAngle += 0.015;
        if (sweepAngle > Math.PI * 2) sweepAngle = 0;

        radarCtx.beginPath();
        radarCtx.moveTo(cx, cy);
        const sweepX = cx + Math.cos(sweepAngle) * maxRadius;
        const sweepY = cy + Math.sin(sweepAngle) * maxRadius;
        radarCtx.lineTo(sweepX, sweepY);

        // Radar sweep gradient trail
        const sweepGrad = radarCtx.createRadialGradient(cx, cy, 5, cx, cy, maxRadius);
        sweepGrad.addColorStop(0, "rgba(0, 240, 255, 0.15)");
        sweepGrad.addColorStop(1, "transparent");
        
        radarCtx.strokeStyle = "rgba(0, 240, 255, 0.3)";
        radarCtx.lineWidth = 2;
        radarCtx.stroke();

        // Draw Satellites
        sats.forEach(sat => {
            if (sat.label === "ARAB-ARROW" && !sat.active) return; // not launched yet

            sat.angle += sat.speed;
            const sx = cx + Math.cos(sat.angle) * (sat.dist * (maxRadius / 100));
            const sy = cy + Math.sin(sat.angle) * (sat.dist * (maxRadius / 100));

            // Check if radar sweep intercepts the satellite to trigger beep & highlight
            const angleDiff = Math.abs(sat.angle % (Math.PI * 2) - sweepAngle);
            const isSwept = angleDiff < 0.1;

            if (isSwept) {
                // Glow effect on sweep overlap
                radarCtx.shadowColor = sat.color;
                radarCtx.shadowBlur = 15;
                radarCtx.fillStyle = "#fff";
            } else {
                radarCtx.shadowBlur = 0;
                radarCtx.fillStyle = sat.color;
            }

            radarCtx.beginPath();
            radarCtx.arc(sx, sy, sat.size, 0, Math.PI * 2);
            radarCtx.fill();
            radarCtx.shadowBlur = 0; // reset

            // Draw label
            radarCtx.fillStyle = "rgba(255, 255, 255, 0.7)";
            radarCtx.font = "8px Cairo";
            radarCtx.fillText(sat.name, sx + 8, sy + 3);
        });

        requestAnimationFrame(drawRadar);
    }
    drawRadar();

    // Dynamically update coordinates in panel
    setInterval(() => {
        // Fluctuations
        const alt1 = (22510 + (Math.random() - 0.5) * 5).toFixed(0);
        const vel1 = (3.07 + (Math.random() - 0.5) * 0.02).toFixed(2);
        const alt2 = (650 + (Math.random() - 0.5) * 2).toFixed(0);
        const vel2 = (7.58 + (Math.random() - 0.5) * 0.04).toFixed(2);

        document.getElementById("sat-alt-1").textContent = `${Number(alt1).toLocaleString('ar-SA')} كم`;
        document.getElementById("sat-vel-1").textContent = `${Number(vel1).toLocaleString('ar-SA')} كم/ث`;
        document.getElementById("sat-alt-2").textContent = `${Number(alt2).toLocaleString('ar-SA')} كم`;
        document.getElementById("sat-vel-2").textContent = `${Number(vel2).toLocaleString('ar-SA')} كم/ث`;
    }, 1500);

    // ----------------------------------------------------------------------
    // Rocket Launch Control & Safety Switch
    // ----------------------------------------------------------------------
    const safetySwitch = document.getElementById("launch-safety-switch");
    const safetyStatusText = document.getElementById("safety-status-text");
    const btnCountdown = document.getElementById("btn-countdown-trigger");
    const btnAbort = document.getElementById("btn-abort-trigger");
    const btnIgnite = document.getElementById("btn-ignite-trigger");
    const throttleSlider = document.getElementById("throttle-range-slider");
    const throttlePct = document.getElementById("throttle-pct-display");
    const countdownTimer = document.getElementById("countdown-timer-val");
    const rocketFire = document.getElementById("rocket-fire-fx");
    const rocketEl = document.getElementById("dashboard-rocket");
    const dashboardWrapper = document.getElementById("main-dashboard");
    
    // Fuel tanks
    const lh2Bar = document.getElementById("lh2-bar");
    const loxBar = document.getElementById("lox-bar");
    const fuelPressBar = document.getElementById("fuel-press-bar");
    const lh2Val = document.getElementById("lh2-val");
    const loxVal = document.getElementById("lox-val");
    const fuelPressVal = document.getElementById("fuel-press-val");

    let countdownInterval = null;
    let launchTimeRemaining = 10.0;
    let systemState = "SAFE"; // SAFE, ARMED, COUNTDOWN, IGNITION, FLIGHT, ABORTED

    safetySwitch.addEventListener("change", () => {
        playBeep(700, 0.06, "square");
        if (safetySwitch.checked) {
            systemState = "ARMED";
            safetyStatusText.textContent = "جاهز للإشعال (صمام الأمان مفتوح)";
            safetyStatusText.className = "switch-status-text text-green";
            btnCountdown.removeAttribute("disabled");
            writeTerminalLine("تنبيه: تم إلغاء تأمين صمام الإطلاق الفضائي. نظام توجيه الصواريخ مستعد.", "warn");
        } else {
            resetLaunchSystem();
            systemState = "SAFE";
            safetyStatusText.textContent = "مُقفل (التحصين نشط)";
            safetyStatusText.className = "switch-status-text text-red";
            btnCountdown.setAttribute("disabled", true);
            writeTerminalLine("تأمين: تم إغلاق صمام الإطلاق الفضائي وتأمين المحركات.", "info");
        }
    });

    btnCountdown.addEventListener("click", () => {
        if (systemState !== "ARMED") return;
        
        playBeep(900, 0.15, "sine");
        systemState = "COUNTDOWN";
        btnCountdown.setAttribute("disabled", true);
        btnAbort.removeAttribute("disabled");
        safetySwitch.setAttribute("disabled", true);
        
        launchTimeRemaining = 10.0;
        countdownTimer.style.color = "var(--accent-amber)";
        
        writeTerminalLine("بدء عملية العد التنازلي التلقائي لصاروخ العرب-سهم.", "warn");
        
        countdownInterval = setInterval(() => {
            launchTimeRemaining -= 0.05;
            if (launchTimeRemaining <= 0) {
                launchTimeRemaining = 0;
                clearInterval(countdownInterval);
                triggerIgnition();
            }
            
            // Format countdown
            countdownTimer.textContent = `00:00:${launchTimeRemaining.toFixed(2).padStart(5, '0')}`;
            
            // Fluctuating fuel cooling flows during T-minus
            const flowPercent = 100 - ((10 - launchTimeRemaining) * 0.4);
            lh2Bar.style.width = `${flowPercent}%`;
            loxBar.style.width = `${flowPercent}%`;
            lh2Val.textContent = `${Math.floor(flowPercent)}٪`;
            loxVal.textContent = `${Math.floor(flowPercent)}٪`;
            
            // Emit ticking alarm beeps
            if (launchTimeRemaining <= 3 && Math.floor(launchTimeRemaining * 10) % 2 === 0) {
                playBeep(880, 0.04, "square", 0.05);
            } else if (Math.floor(launchTimeRemaining) !== Math.floor(launchTimeRemaining + 0.05)) {
                playBeep(440, 0.05, "sine", 0.05);
            }
            
            // Log diagnostic alerts in Arabic
            if (Math.abs(launchTimeRemaining - 7) < 0.05) {
                writeTerminalLine("[العد التنازلي]: T-7 ثواني. تفعيل أنظمة تبريد المحرك بالهيدروجين.", "info");
            }
            if (Math.abs(launchTimeRemaining - 4) < 0.05) {
                writeTerminalLine("[العد التنازلي]: T-4 ثواني. تحويل طاقة الصاروخ للبطاريات الداخلية.", "info");
            }
            if (Math.abs(launchTimeRemaining - 1.5) < 0.05) {
                writeTerminalLine("[العد التنازلي]: T-1.5 ثانية. نظام حرق غاز الإطلاق نشط.", "warn");
            }

        }, 50);
    });

    function triggerIgnition() {
        systemState = "IGNITION";
        countdownTimer.style.color = "var(--accent-red)";
        countdownTimer.textContent = "00:00:00.00";
        writeTerminalLine("[العد التنازلي]: T-0 ثانية. إشعال المحرك الرئيسي!", "success");

        btnIgnite.removeAttribute("disabled");
        // Automatically proceed to flight if desired, let's auto-ignite engine hum
        startEngineRumble();
        setEngineVolume(0.3, 40);
        rocketFire.style.display = "block";
        dashboardWrapper.classList.add("rumble-active");
        
        // Add ignition shake style
        const style = document.createElement("style");
        style.id = "shake-css";
        style.textContent = `
            .rumble-active {
                animation: shake-control 0.1s infinite alternate;
            }
            @keyframes shake-control {
                from { transform: translate(1px, 1px) rotate(0deg); }
                to { transform: translate(-1px, -1px) rotate(0.1deg); }
            }
        `;
        document.head.appendChild(style);

        // Turn guidance and ignition panels on dashboard to active warning states
        document.getElementById("diag-igniter").className = "diagnostic-box green blinking-dot";
        
        setTimeout(() => {
            if (systemState === "IGNITION") {
                systemState = "FLIGHT";
                throttleSlider.removeAttribute("disabled");
                throttleSlider.value = 40;
                updateThrottle(40);
                
                // Add rocket to orbital radar
                sats[2].active = true;
                sats[2].angle = 0;

                writeTerminalLine("تأكيد إقلاع العرب-سهم! مسار الرحلة متطابق مع المنحنى المداري الحسابي.", "success");
                startFlightTelemetrySimulation();
            }
        }, 1500);
    }

    // Abort Launch
    btnAbort.addEventListener("click", () => {
        triggerAbort();
    });

    function triggerAbort() {
        clearInterval(countdownInterval);
        stopEngineRumble();
        
        systemState = "ABORTED";
        countdownTimer.style.color = "var(--accent-red)";
        countdownTimer.textContent = "إلغاء طارئ";
        
        // Reset effects
        rocketFire.style.display = "none";
        dashboardWrapper.classList.remove("rumble-active");
        const shakeStyle = document.getElementById("shake-css");
        if (shakeStyle) shakeStyle.remove();
        
        sats[2].active = false; // remove rocket from radar

        // Diagnostics fail
        document.getElementById("diag-igniter").className = "diagnostic-box red";
        document.getElementById("diag-telemetry").className = "diagnostic-box red";
        document.getElementById("diag-guidance").className = "diagnostic-box red";
        document.getElementById("diag-payload").className = "diagnostic-box red";

        // Threat level
        const threatVal = document.getElementById("threat-level-val");
        const threatPulse = document.getElementById("threat-pulse-ring");
        threatVal.textContent = "إنذار أحمر: إلغاء إطلاق طارئ";
        threatVal.className = "value-glow text-red";
        threatPulse.className = "pulse-ring red";

        // Play alarm sound sequence
        playToneSequence([
            { freq: 400, dur: 0.3, type: "sawtooth", vol: 0.15 },
            { freq: 300, dur: 0.3, type: "sawtooth", vol: 0.15 },
            { freq: 400, dur: 0.3, type: "sawtooth", vol: 0.15 },
            { freq: 300, dur: 0.3, type: "sawtooth", vol: 0.15 }
        ], 0.3);

        writeTerminalLine("🚨 [تحذير]: تم إلغاء المهمة فورياً! تصريف صمامات الهيدروجين والأكسجين في الجو لتجنب الاحتراق.", "error");

        btnCountdown.setAttribute("disabled", true);
        btnAbort.setAttribute("disabled", true);
        btnIgnite.setAttribute("disabled", true);
        throttleSlider.setAttribute("disabled", true);
        throttleSlider.value = 0;
        throttlePct.textContent = "٠٪";

        setTimeout(() => {
            safetySwitch.removeAttribute("disabled");
        }, 3000);
    }

    function resetLaunchSystem() {
        clearInterval(countdownInterval);
        stopEngineRumble();
        
        systemState = "SAFE";
        countdownTimer.style.color = "var(--accent-red)";
        countdownTimer.textContent = "00:00:10.00";
        
        rocketFire.style.display = "none";
        dashboardWrapper.classList.remove("rumble-active");
        const shakeStyle = document.getElementById("shake-css");
        if (shakeStyle) shakeStyle.remove();

        sats[2].active = false;
        
        lh2Bar.style.width = "100%";
        loxBar.style.width = "100%";
        lh2Val.textContent = "١٠٠٪";
        loxVal.textContent = "١٠٠٪";

        // Diagnostics green again
        document.getElementById("diag-igniter").className = "diagnostic-box green";
        document.getElementById("diag-telemetry").className = "diagnostic-box green";
        document.getElementById("diag-guidance").className = "diagnostic-box green";
        document.getElementById("diag-payload").className = "diagnostic-box green";

        const threatVal = document.getElementById("threat-level-val");
        const threatPulse = document.getElementById("threat-pulse-ring");
        threatVal.textContent = "مستوى طبيعي [أخضر]";
        threatVal.className = "value-glow text-green";
        threatPulse.className = "pulse-ring green";

        btnCountdown.setAttribute("disabled", true);
        btnAbort.setAttribute("disabled", true);
        btnIgnite.setAttribute("disabled", true);
        throttleSlider.setAttribute("disabled", true);
        throttleSlider.value = 0;
        throttlePct.textContent = "٠٪";
        safetySwitch.removeAttribute("disabled");
        speedMultiplier = 1;
    }

    // Manual throttle controller
    throttleSlider.addEventListener("input", () => {
        const val = parseInt(throttleSlider.value);
        updateThrottle(val);
    });

    function updateThrottle(val) {
        throttlePct.textContent = `${Number(val).toLocaleString('ar-SA')}٪`;
        speedMultiplier = 1 + (val / 10); // accelerate star travel backdrop

        if (systemState === "FLIGHT" || systemState === "IGNITION") {
            // Adjust audio frequency & gain based on throttle
            setEngineVolume(val / 100, 40 + (val * 0.6));

            // Dynamically scale shake intensity based on throttle output
            const shakeStyle = document.getElementById("shake-css");
            if (shakeStyle) {
                const amp = (val / 25).toFixed(1);
                shakeStyle.textContent = `
                    .rumble-active {
                        animation: shake-control 0.1s infinite alternate;
                    }
                    @keyframes shake-control {
                        from { transform: translate(${amp}px, ${amp}px) rotate(0deg); }
                        to { transform: translate(-${amp}px, -${amp}px) rotate(0.1deg); }
                    }
                `;
            }
        }
    }

    let flightSimInterval = null;
    function startFlightTelemetrySimulation() {
        if (flightSimInterval) clearInterval(flightSimInterval);
        
        let altitude = 0.5; // km
        let velocity = 1200; // m/s
        
        flightSimInterval = setInterval(() => {
            if (systemState !== "FLIGHT") {
                clearInterval(flightSimInterval);
                return;
            }
            
            const currentThrottle = parseInt(throttleSlider.value) / 100;
            altitude += (velocity / 1000) * 0.2 * currentThrottle;
            velocity += 9.8 * 0.2 * (currentThrottle * 3 - 1); // gravity effects

            // Update rocket visual position slightly
            const hoverY = Math.sin(Date.now() / 200) * 2;
            rocketEl.style.transform = `translateY(${-altitude * 0.05 + hoverY}px)`;

            // Random fuel burn
            let currentLh2 = parseFloat(lh2Val.textContent.replace('٪',''));
            currentLh2 -= 0.12 * currentThrottle;
            if (currentLh2 < 0) currentLh2 = 0;
            lh2Bar.style.width = `${currentLh2}%`;
            lh2Val.textContent = `${Math.floor(currentLh2)}٪`;

            if (Math.random() < 0.25) {
                writeTerminalLine(`[تليمتري الطيران]: الارتفاع الحالي ${altitude.toFixed(2)} كم، السرعة الحركية ${velocity.toFixed(0)} م/ث.`, "info");
            }

            if (currentLh2 <= 0) {
                writeTerminalLine("[تليمتري]: نفاذ وقود محرك المرحلة الأولى. فصل خزانات الدفع التكميلية.", "warn");
                clearInterval(flightSimInterval);
                stopEngineRumble();
                rocketFire.style.display = "none";
                dashboardWrapper.classList.remove("rumble-active");
            }

        }, 200);
    }

    // ----------------------------------------------------------------------
    // Monospace Terminal Console & Logging
    // ----------------------------------------------------------------------
    const terminalViewport = document.getElementById("terminal-viewport");
    const terminalInput = document.getElementById("terminal-input-box");

    function writeTerminalLine(text, type = "info") {
        const line = document.createElement("div");
        line.className = `term-line ${type}`;
        
        const timestamp = new Date().toLocaleTimeString('ar-EG');
        line.textContent = `[${timestamp}] ${text}`;
        
        terminalViewport.appendChild(line);
        terminalViewport.scrollTop = terminalViewport.scrollHeight;

        // Cap lines at 50
        while (terminalViewport.children.length > 50) {
            terminalViewport.removeChild(terminalViewport.firstChild);
        }
    }

    // Input Command Handler
    terminalInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            const val = terminalInput.value.trim();
            if (!val) return;
            
            playBeep(650, 0.05, "sine", 0.08);
            writeTerminalLine(`CMD > ${val}`, "command");
            terminalInput.value = "";

            parseTerminalCommand(val);
        }
    });

    function parseTerminalCommand(cmd) {
        const lowerCmd = cmd.toLowerCase();
        
        if (lowerCmd === "مساعدة" || lowerCmd === "help" || lowerCmd === "الأوامر") {
            writeTerminalLine("قائمة الأوامر الفضائية المتاحة:", "info");
            writeTerminalLine(" - مساعدة: عرض خيارات التحكم.", "info");
            writeTerminalLine(" - فحص: فحص حالة المفاعلات والأنظمة الفرعية.", "info");
            writeTerminalLine(" - طقس: قراءة تقرير العواصف الكونية والرياح المغناطيسية.", "info");
            writeTerminalLine(" - مسح: تفريغ شاشة سجل الأوامر.", "info");
            writeTerminalLine(" - إطلاق: بدء العد التنازلي التلقائي (يتطلب فتح صمام الأمان).", "warn");
            writeTerminalLine(" - إيقاف: تفعيل نظام إلغاء الإطلاق الطارئ السريع.", "error");
        } 
        else if (lowerCmd === "مسح" || lowerCmd === "clear") {
            terminalViewport.innerHTML = "";
            writeTerminalLine("تم مسح شاشة السجلات بنجاح.", "success");
        } 
        else if (lowerCmd === "فحص" || lowerCmd === "sys" || lowerCmd === "check") {
            writeTerminalLine("جاري إجراء فحص كامل للأنظمة الميكانيكية والكهربائية...", "info");
            setTimeout(() => {
                writeTerminalLine("مفاعلات الدفع الأيوني: تعمل بكفاءة ٩٨.٤٪", "success");
                writeTerminalLine("خطوط تواصل البيانات الكمية: مستقرة وزمن الاستجابة ٢ ميلي ثانية.", "success");
                writeTerminalLine("تكامل درع الحماية الحرارية: ١٠٠٪", "success");
            }, 800);
        } 
        else if (lowerCmd === "طقس" || lowerCmd === "weather") {
            writeTerminalLine(`[الطقس الفضائي]: الرياح الشمسية: ${document.getElementById("solar-wind-val").textContent}. الإشعاع الكوني: ${document.getElementById("radiation-val").textContent}.`, "info");
            writeTerminalLine("توقعات الـ٢٤ ساعة المقبلة: مستقر، لا توجد انبعاثات شمسية خطرة.", "success");
        } 
        else if (lowerCmd === "إطلاق" || lowerCmd === "launch") {
            if (systemState === "SAFE") {
                writeTerminalLine("خطأ: تعذر تفعيل العد التنازلي. صمام الأمان مُقفل حالياً.", "error");
                playBeep(250, 0.2, "sawtooth");
            } else if (systemState === "ARMED") {
                btnCountdown.click();
            } else {
                writeTerminalLine("خطأ: النظام قيد التشغيل بالفعل.", "warn");
            }
        } 
        else if (lowerCmd === "إيقاف" || lowerCmd === "abort" || lowerCmd === "stop") {
            if (systemState === "COUNTDOWN" || systemState === "FLIGHT" || systemState === "IGNITION") {
                triggerAbort();
            } else {
                writeTerminalLine("خطأ: لا يوجد صاروخ نشط لإيقافه.", "warn");
            }
        } 
        else {
            writeTerminalLine(`خطأ: الأمر المكتوب "${cmd}" غير معروف بنظام تشغيل مركز القيادة. اكتب "مساعدة" لعرض القائمة.`, "error");
            playBeep(250, 0.15, "sawtooth");
        }
    }

    // System event loop (Simulate active command center background notifications)
    function startTelemetryUpdates() {
        const eventLogs = [
            "قناة الاتصال بالرواد: تم استلام نبضة تواصل بيومترية تلقائية.",
            "مسبار الأمل-٢: تصحيح مسار المحاذاة المدارية بنجاح.",
            "هوائي الاتصال رقم ٣: تم تحويل اتجاه الاستقطاب نحو المريخ.",
            "أجهزة الاستشعار: رصد انخفاض طفيف في مستويات الضغط الهيدروليكي للمرحلة الأولى، يتم التعويض تلقائياً.",
            "الطقس الفضائي: زيادة طفيفة في سرعة الرياح الشمسية لـ ٤٨٠ كم/ث.",
            "تم بث بروتوكول مزامنة التوقيت الذري مع قاعدة المريخ الأرضية."
        ];

        setInterval(() => {
            if (systemState === "SAFE" || systemState === "ARMED") {
                const log = eventLogs[Math.floor(Math.random() * eventLogs.length)];
                writeTerminalLine(log, "info");
            }
        }, 5500);
    }

    // ----------------------------------------------------------------------
    // AI Space Assistant "Orion" Interaction
    // ----------------------------------------------------------------------
    const aiBubble = document.getElementById("ai-response-bubble");
    const aiTriggers = document.querySelectorAll(".btn-hud-shortcut");

    const aiAnswers = {
        "أنظمة": "قمت بتحليل كامل لكبسولة الرواد والأنظمة الحركية. كفاءة المحركات الفرعية ٩٨٪، درع الحرارة بارد ومستقر، ومولد طاقة البلازما ينتج ٢.٤ ميجاوات. لا توجد أي أعطال أو شذوذ رقمي.",
        "طقس": "الطقس الفضائي في قمة استقراره. مستشعرات الإشعاع تسجل معدلات منخفضة للغاية. الغلاف الجوي المغناطيسي للأرض يحمي المركبة بالكامل. لا أثر لأي عواصف شمسية من فئة X في الأفق القريب.",
        "مدار": "جاري حساب الإحداثيات... تم التنبؤ بمسار العرب-سهم. تم جدولة مناورة الدفع القادمة لتوفير ٨.٢٪ من الوقود، وتجنب منطقة الخردة المدارية المكتشفة حديثاً.",
        "تواصل": "قناة الاتصال مشفرة وخالية من التشويش. سرعة البث مع كبسولة العقيد خالد منصور تبلغ ٢٥٠ ميجابت/ثانية. المؤشرات البيومترية لكلا رائدي الفضاء تقع ضمن النطاق الطبيعي تماماً."
    };

    aiTriggers.forEach(btn => {
        btn.addEventListener("click", () => {
            const cmd = btn.getAttribute("data-cmd");
            playBeep(750, 0.08, "sine", 0.08);
            
            // Text visual loading effect
            aiBubble.textContent = "جاري الحساب والتحليل الكمي للطلب...";
            aiBubble.style.opacity = 0.5;

            setTimeout(() => {
                aiBubble.textContent = aiAnswers[cmd] || "تحياتي قائد، تعذر العثور على تقرير فوري. يرجى إعادة إرسال طلب التليمتري.";
                aiBubble.style.opacity = 1;
                playBeep(900, 0.12, "sine", 0.05);
            }, 600);
        });
    });

    // ----------------------------------------------------------------------
    // Astronaut Vitals Canvas ECG Wave
    // ----------------------------------------------------------------------
    const ecgCanvases = [
        { canvas: document.getElementById("ecg-canvas-1"), ctx: document.getElementById("ecg-canvas-1").getContext("2d"), x: 0, hrVar: "crew-1-hr", baseHr: 72 },
        { canvas: document.getElementById("ecg-canvas-2"), ctx: document.getElementById("ecg-canvas-2").getContext("2d"), x: 0, hrVar: "crew-2-hr", baseHr: 81 }
    ];

    function initECG() {
        ecgCanvases.forEach(item => {
            item.canvas.width = item.canvas.parentElement.clientWidth;
            item.canvas.height = item.canvas.parentElement.clientHeight;
            item.ctx.strokeStyle = "var(--cyan-glow)";
            item.ctx.lineWidth = 1.5;
            item.ctx.fillStyle = "rgba(0, 0, 0, 0.9)";
        });
    }

    function drawECG() {
        ecgCanvases.forEach((item, index) => {
            const ctx = item.ctx;
            const canvas = item.canvas;
            const width = canvas.width;
            const height = canvas.height;

            // Shift and draw tail
            ctx.fillStyle = "rgba(2, 2, 8, 0.08)"; // trail fade
            ctx.fillRect(0, 0, width, height);

            ctx.beginPath();
            ctx.strokeStyle = index === 0 ? "var(--cyan-glow)" : "#bd00ff";
            ctx.lineWidth = 1.5;

            // Generate ECG logic waves (PQRST complexes)
            const speed = 2.5;
            item.x += speed;
            if (item.x > width) item.x = 0;

            let y = height / 2;
            const cycle = (item.x % 60);

            if (cycle > 15 && cycle < 18) {
                y -= 4; // P wave
            } else if (cycle >= 18 && cycle < 20) {
                y = height / 2; // Baseline
            } else if (cycle >= 20 && cycle < 22) {
                y += 6; // Q wave
            } else if (cycle >= 22 && cycle < 25) {
                y -= height * 0.7; // R spike (massive contraction)
            } else if (cycle >= 25 && cycle < 28) {
                y += height * 0.3; // S wave
            } else if (cycle >= 28 && cycle < 32) {
                y = height / 2; // Baseline
            } else if (cycle >= 32 && cycle < 37) {
                y -= 5; // T wave
            }

            // Draw line
            ctx.moveTo(item.x - speed, height / 2);
            ctx.lineTo(item.x, y);
            ctx.stroke();

            // Heart Rate display fluctuations
            if (item.x % 100 < speed) {
                // If launching, heart rate increases
                let hr = item.baseHr;
                if (systemState === "COUNTDOWN") {
                    hr += Math.floor((10 - launchTimeRemaining) * 3);
                } else if (systemState === "FLIGHT" || systemState === "IGNITION") {
                    hr += 35 + Math.floor(Math.random() * 8);
                } else {
                    hr += Math.floor((Math.random() - 0.5) * 4);
                }
                document.getElementById(item.hrVar).textContent = `${Number(hr).toLocaleString('ar-SA')} نبضة/د`;
            }
        });

        requestAnimationFrame(drawECG);
    }

    initECG();
    drawECG();

    window.addEventListener("resize", () => {
        initECG();
    });
});
