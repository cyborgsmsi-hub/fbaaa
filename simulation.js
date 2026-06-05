// --- Global Simulator Context ---
const canvas = document.getElementById('simCanvas');
const ctx = canvas.getContext('2d');

let molecules = [];
let nonPolarCharges = [];
let flowParticles = [];
let simulationMode = 'general'; // 'general' or 'molecule'
let activeExperiment = 'dielectric'; // 'dielectric', 'series', 'parallel'
let d1 = 5.0; // mm
let d2 = 5.0; // mm
let A1 = 200; // mm2
let A2 = 200; // mm2
let seriesFixedCharge = null;
let parallelFixedCharge = null;
let k1 = 1.0;
let k2 = 1.0;

function initMolecules() {
    molecules = [];
    for (let i = 0; i < 18; i++) {
        molecules.push({
            relX: Math.random() * 0.88 + 0.06,
            relY: Math.random() * 0.8 + 0.1,
            angle: Math.random() * Math.PI * 2,
            separation: 0
        });
    }
    flowParticles = [];
    for (let i = 0; i < 30; i++) {
        flowParticles.push({
            y: Math.random(),
            speed: Math.random() * 0.005 + 0.002
        });
    }
    
    // Initialize 4 charges for non-polar dielectric: 2 positive, 2 negative
    nonPolarCharges = [];
    for (let i = 0; i < 4; i++) {
        nonPolarCharges.push({
            relX: 0.15 + i * 0.23 + (Math.random() - 0.5) * 0.05, // distribute across the slab
            relY: 0.25 + Math.random() * 0.5,
            isPlus: i < 2, // 2 positive, 2 negative
            typeIndex: i % 2 // 0 or 1
        });
    }
}

// --- Translations Dictionary ---
const translations = {
    ar: {
        title: "محاكاة العازل الكهربائي التفاعلية",
        subtitle: "تجربة ذكية لاستكشاف سلوك الاستقطاب الكهربائي (شكل 8-b)",
        live_view: "العرض المباشر",
        status_connected: "البطارية متصلة",
        status_disconnected: "البطارية مفصولة",
        legend_e: "المجال المؤثر (E)",
        legend_ed: "مجال العازل (Ed)",
        legend_ek: "المجال المحصل (Ek)",
        formula_label: "المجال الكهربائي المحصل:",
        tab_controls: "التحكم والقياس",
        tab_theory: "الدرس والتجربة",
        tab_quiz: "اختبر نفسك",
        metric_c: "السعة (C)",
        metric_q: "الشحنة (Q)",
        metric_v: "فرق الجهد (V)",
        metric_e: "المجال المحصل (Ek)",
        ctrl_title: "إعدادات التجربة",
        ctrl_battery: "حالة البطارية:",
        btn_connected: "متصلة بالبطارية",
        btn_disconnected: "مفصولة عن البطارية",
        ctrl_dielectric_type: "نوع المادة العازلة:",
        btn_polar: "قطبية (Polar)",
        btn_nonpolar: "غير قطبية (Non-polar)",
        ctrl_insertion: "إدخال لوح العازل:",
        ctrl_k: "ثابت العزل (k):",
        preset_vacuum: "هواء (1.0)",
        preset_poly: "بولي إيثيلين (2.3)",
        preset_paper: "ورق (3.5)",
        preset_glass: "زجاج (6.0)",
        adv_settings: "أبعاد المتسعة والجهد (متقدم)",
        ctrl_d: "البعد بين الصفيحتين (d):",
        ctrl_a: "المساحة السطحية للصفيحة (A):",
        ctrl_v0: "جهد المصدر الابتدائي:",
        footer_ref: "تم تطوير هذه المحاكاة طبقاً للمنهج الدراسي العراقي (الفيزياء للصف السادس العلمي - الفصل الأول: المتسعات).",
        footer_rights: "محاكاة تفاعلية ذكية للتعليم الرقمي.",
        trend_stable: "ثابتة",
        trend_stable_v: "ثابت",
        trend_c_increase: "زادت بمقدار x",
        trend_q_increase: "شحنات إضافية",
        trend_v_decrease: "انخفض بمقدار /k",
        trend_e_decrease: "ضعف بمقدار /k",
        mode_general: "المتسعة والعازل (العرض العام)",
        mode_molecule: "استقطاب جزيء (شكل 8)",
        label_fig8a: "المتسعة غير مشحونة\nالشكل (8-a)",
        label_fig8b: "المتسعة مشحونة\nالشكل (8-b)",
        label_positive_plate: "صفيحة موجبة (+)",
        label_negative_plate: "صفيحة سالبة (−)",
        label_nucleus: "النواة الموجبة",
        label_electron_cloud: "السحابة الإلكترونية السالبة",
        label_displacement: "إزاحة مركزي الشحنتين إزاحة ضئيلة",
        label_field_e: "المجال المؤثر (E)",
        label_field_ed: "مجال العازل الداخلي (Ed)",
        label_field_ek: "المجال المحصل (Ek = E - Ed)",
        
        // New curriculum keys
        results_panel_title: "لوحة النتائج المنهجية (جدول المقارنة الفوري)",
        table_header_quantity: "الكمية الفيزيائية",
        table_header_before: "قبل إدخال العازل (الهواء)",
        table_header_after: "بعد إدخال العازل (k)",
        table_header_behavior: "سلوك الكمية والمعادلة المنهجية",
        qty_capacitance: "سعة المتسعة (C)",
        qty_charge: "الشحنة المختزنة (Q)",
        qty_voltage: "فرق الجهد (V)",
        qty_field: "المجال الكهربائي المحصل (Ek)",
        behavior_capacitance: "تزداد بنسبة ثابت العزل: Ck = k · C",
        behavior_charge_connected: "تزداد بنسبة ثابت العزل: Qk = k × Q",
        behavior_charge_disconnected: "ثابتة لأن المتسعة مفصولة: Qk = Q",
        behavior_voltage_connected: "ثابتة لأن المتسعة متصلة بالبطارية: Vk = V",
        behavior_voltage_disconnected: "يقل بنسبة ثابت العزل: Vk = V / k",
        behavior_field_connected: "ثابتة لثبوت فرق الجهد والبعد: Ek = E",
        behavior_field_disconnected: "يقل بنسبة ثابت العزل: Ek = E / k",
        
        activity_card_title: "تفاصيل النشاط المنهجي",
        activity_name_label: "اسم النشاط:",
        activity_name_val: "تأثير إدخال عازل كهربائي بين صفيحتي متسعة مشحونة ومفصولة عن البطارية في مقدار فرق الجهد الكهربائي بينهما (تجربة فاراداي) وما تأثيره في سعة المتسعة.",
        activity_tools_label: "أدوات النشاط:",
        tool1: "متسعة ذات صفيحتين متوازيتين (العازل بينهما هواء) غير مشحونة.",
        tool2: "بطارية ذات فولطية مناسبة.",
        tool3: "جهاز فولتمتر (أوفوميتر) لقياس فرق الجهد.",
        tool4: "أسلاك توصيل.",
        tool5: "لوح من مادة عازلة كهربائياً ثابت عزلها k.",
        activity_steps_label: "خطوات النشاط (تفاعلية):",
        step1_title: "الخطوة 1: شحن المتسعة",
        step1_desc: "اربط قطبي البطارية بصفيحتي المتسعة (اسحب مقبض الجهد في البطارية لشحن المتسعة).",
        step2_title: "الخطوة 2: فصل المتسعة",
        step2_desc: "افصل البطارية عن الصفيحتين (اضغط على المفتاح الأحمر بجانب السلك لقطع الاتصال).",
        step3_title: "الخطوة 3: قراءة الجهد الابتدائي",
        step3_desc: "الأوفوميتر يقيس فرق الجهد الابتدائي بين الصفيحتين.",
        step4_title: "الخطوة 4: إدخال لوح العازل",
        step4_desc: "اسحب لوح العازل (بالمقبض الذهبي) وأدخله بين الصفيحتين لتلاحظ انخفاض فرق الجهد وزيادة السعة.",
        
        tool_battery: "بطارية مستمرة",
        tool_switch: "مفتاح قطع/ربط",
        tool_dielectric: "لوح العازل (ثابت K)",
        tool_plates: "صفيحتا المتسعة",
        tool_voltmeter: "الفولتمتر (الأوفوميتر)",
        tool_wires: "أسلاك التوصيل",
        molecule_explanation_title: "تفسير الاستقطاب الجزيئي:",
        molecule_explanation_polar: "تمتلك جزيئات المادة العازلة القطبية عزومًا كهربائية ثنائية القطب (دايبولات) دائمية التوجّه. عند شحن المتسعة، يؤثر المجال الكهربائي بين صفيحتيها في هذه الدايبولات ويجعل معظمها يصطف بموازاة المجال الكهربائي المؤثر، ونتيجة لذلك يتولد مجال كهربائي داخل العازل (Ed) اتجاهه معاكس للمجال المؤثر (E)، فيعمل على إضعاف المجال الكهربائي المحصل (Ek).",
        molecule_explanation_nonpolar: "في العوازل غير القطبية، يعمل المجال الكهربائي بين صفيحتي المتسعة المشحونة على إزاحة مركزي الشحنتين الموجبة والسالبة في الجزيء الواحد إزاحة ضئيلة فتكتسب عزومًا ثنائية القطب مؤقتة بطريقة الحث. وتظهر شحنة سطحية مستحثة (موجبة وسالبة) على وجهي العازل، فيتولد مجال كهربائي داخل العازل (Ed) يعاكس المجال المؤثر ويعمل على تقليل المجال المحصل (Ek).",
        nav_dielectric: "العازل الكهربائي",
        nav_series: "ربط التوالي",
        nav_parallel: "ربط التوازي",
        nav_faraday: "نشاط فراداي",
        nav_polar: "العوازل القطبية",
        nav_nonpolar: "العوازل غير القطبية",
        nav_charge_discharge: "شحن وتفريغ المتسعة",
        back_btn: "الرجوع لقائمة الفصول"
    },
    en: {
        title: "Interactive Dielectric Simulation",
        subtitle: "A smart simulator exploring electric polarization (Figure 8-b)",
        live_view: "Live View",
        status_connected: "Battery Connected",
        status_disconnected: "Battery Disconnected",
        legend_e: "External Field (E)",
        legend_ed: "Dielectric Field (Ed)",
        legend_ek: "Net Field (Ek)",
        formula_label: "Net Electric Field:",
        tab_controls: "Controls & Metrics",
        tab_theory: "Theory & Lesson",
        tab_quiz: "Quiz Yourself",
        metric_c: "Capacitance (C)",
        metric_q: "Charge (Q)",
        metric_v: "Voltage (V)",
        metric_e: "Net Field (Ek)",
        ctrl_title: "Experiment Settings",
        ctrl_battery: "Battery State:",
        btn_connected: "Connected to Battery",
        btn_disconnected: "Disconnected from Battery",
        ctrl_dielectric_type: "Dielectric Type:",
        btn_polar: "Polar",
        btn_nonpolar: "Non-polar",
        ctrl_insertion: "Dielectric Slab Insertion:",
        ctrl_k: "Dielectric Constant (k):",
        preset_vacuum: "Air (1.0)",
        preset_poly: "Polyethylene (2.3)",
        preset_paper: "Paper (3.5)",
        preset_glass: "Glass (6.0)",
        adv_settings: "Dimensions & Voltage (Advanced)",
        ctrl_d: "Plate Separation (d):",
        ctrl_a: "Plate Surface Area (A):",
        ctrl_v0: "Initial Battery Voltage:",
        footer_ref: "This simulation is built in accordance with the Iraqi physics curriculum (6th Scientific Grade - Chapter 1: Capacitors).",
        footer_rights: "Smart Interactive Simulation for Digital Education.",
        trend_stable: "Constant",
        trend_stable_v: "Constant",
        trend_c_increase: "Increased by x",
        trend_q_increase: "Extra Charges",
        trend_v_decrease: "Reduced by /k",
        trend_e_decrease: "Weakened by /k",
        mode_general: "Capacitor & Dielectric (General View)",
        mode_molecule: "Molecule Polarization (Fig 8)",
        label_fig8a: "Uncharged Capacitor\nFigure (8-a)",
        label_fig8b: "Charged Capacitor\nFigure (8-b)",
        label_positive_plate: "Positive Plate (+)",
        label_negative_plate: "Negative Plate (−)",
        label_nucleus: "Positive Nucleus",
        label_electron_cloud: "Negative Electron Cloud",
        label_displacement: "Slight displacement of charge centers",
        label_field_e: "External Field (E)",
        label_field_ed: "Internal Dielectric Field (Ed)",
        label_field_ek: "Net Field (Ek = E - Ed)",
        
        // New curriculum keys
        results_panel_title: "Methodological Results Panel (Comparison Table)",
        table_header_quantity: "Physical Quantity",
        table_header_before: "Before Dielectric (Air)",
        table_header_after: "After Dielectric (k)",
        table_header_behavior: "Behavior & Methodological Equation",
        qty_capacitance: "Capacitance (C)",
        qty_charge: "Stored Charge (Q)",
        qty_voltage: "Potential Difference (V)",
        qty_field: "Net Electric Field (Ek)",
        behavior_capacitance: "Increases by k: Ck = k · C",
        behavior_charge_connected: "Increases by k: Qk = k × Q",
        behavior_charge_disconnected: "Constant since disconnected: Qk = Q",
        behavior_voltage_connected: "Constant since connected to battery: Vk = V",
        behavior_voltage_disconnected: "Decreases by k: Vk = V / k",
        behavior_field_connected: "Constant due to fixed voltage & d: Ek = E",
        behavior_field_disconnected: "Decreases by k: Ek = E / k",
        
        activity_card_title: "Curriculum Activity Details",
        activity_name_label: "Activity Name:",
        activity_name_val: "Effect of inserting a dielectric between the plates of a charged and disconnected capacitor on the potential difference between them (Faraday's Experiment) and its effect on capacitance.",
        activity_tools_label: "Activity Tools:",
        tool1: "A parallel-plate capacitor (uncharged, air-filled).",
        tool2: "A battery with appropriate voltage.",
        tool3: "A voltmeter (Avometer) to measure potential difference.",
        tool4: "Connecting wires.",
        tool5: "A dielectric slab with dielectric constant k.",
        activity_steps_label: "Activity Steps (Interactive):",
        step1_title: "Step 1: Charge the Capacitor",
        step1_desc: "Connect the battery poles to the capacitor plates (drag the battery voltage slider to charge).",
        step2_title: "Step 2: Disconnect the Capacitor",
        step2_desc: "Disconnect the battery from the plates (click the red switch near the wire to disconnect).",
        step3_title: "Step 3: Read Initial Voltage",
        step3_desc: "The Avometer wires connect to the plates, displaying the initial potential difference.",
        step4_title: "Step 4: Insert the Dielectric Slab",
        step4_desc: "Drag and insert the dielectric slab to observe the voltage drop and capacitance increase.",
        
        tool_battery: "DC Battery",
        tool_switch: "Connection Switch",
        tool_dielectric: "Dielectric Slab (k)",
        tool_plates: "Capacitor Plates",
        tool_voltmeter: "Voltmeter (Avometer)",
        tool_wires: "Connecting Wires",
        molecule_explanation_title: "Molecular Polarization:",
        molecule_explanation_polar: "The molecules of polar dielectrics possess permanent electric dipole moments. When the capacitor is charged, the electric field between its plates acts on these dipoles, aligning most of them parallel to the external field. Consequently, an internal electric field (Ed) is generated opposing the external field (E), which weakens the net electric field (Ek).",
        molecule_explanation_nonpolar: "In non-polar dielectrics, the electric field between the plates of the charged capacitor displaces the centers of positive and negative charges in each molecule by a small distance, acquiring temporary dipole moments by induction. Induced surface charges (positive and negative) appear on the faces of the slab, generating an internal field (Ed) that opposes the external field and reduces the net field (Ek).",
        nav_dielectric: "Dielectric Slab",
        nav_series: "Series Connection",
        nav_parallel: "Parallel Connection",
        nav_faraday: "Faraday Activity",
        nav_polar: "Polar Dielectrics",
        nav_nonpolar: "Non-polar Dielectrics",
        nav_charge_discharge: "Charging/Discharging",
        back_btn: "Back to Chapters"
    }
};

let currentLang = 'ar';

function translatePage() {
    const tr = translations[currentLang];
    document.querySelectorAll('[data-key]').forEach(el => {
        const key = el.getAttribute('data-key');
        if (tr[key]) {
            const icon = el.querySelector('i');
            if (icon) {
                el.innerHTML = '';
                el.appendChild(icon);
                el.appendChild(document.createTextNode(' ' + tr[key]));
            } else {
                el.textContent = tr[key];
            }
        }
    });

    const backBtn = document.getElementById('back-btn');
    if (backBtn) {
        const backIcon = backBtn.querySelector('i');
        if (backIcon) {
            backIcon.className = currentLang === 'ar' ? 'fa-solid fa-chevron-right' : 'fa-solid fa-chevron-left';
        }
    }

    const langBtnText = document.getElementById('lang-text');
    if (langBtnText) {
        langBtnText.textContent = currentLang === 'ar' ? 'English' : 'العربية';
    }
}

function setLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    translatePage();
    updatePhysicsValues();
}

document.getElementById('lang-btn').addEventListener('click', () => {
    const nextLang = currentLang === 'ar' ? 'en' : 'ar';
    setLanguage(nextLang);
});

// --- Physics Engine & Variables ---
const EPSILON_0 = 8.854; // scaled permittivity

// User-adjustable parameters
let isBatteryConnected = true;
let dielectricType = 'nonpolar'; // 'polar' or 'nonpolar'
let insertionPercent = 0; // 0 to 100
let k = 2.3; // Default to polyethylene matching preset
let plateSeparation = 5.0; // mm
let plateArea = 200; // mm2
let initialVoltage = 10.0; // Volts

// Saved values when disconnected
let fixedCharge = null;

// Interaction states
let hoveredElement = null;
let activeDrag = null;
let dragStartVal = 0;
let dragStartX = 0;
let dragStartY = 0;

function updatePhysicsValues() {
    if (activeExperiment === 'series') {
        const C1 = (EPSILON_0 * k1 * 200) / (d1 * 100);
        const C2 = (EPSILON_0 * k2 * 200) / (d2 * 100);
        const C_eq = (C1 * C2) / (C1 + C2);
        
        let Q_eq, V_eq, V1, V2;
        if (isBatteryConnected) {
            V_eq = initialVoltage;
            Q_eq = C_eq * V_eq;
            seriesFixedCharge = Q_eq;
            V1 = Q_eq / C1;
            V2 = Q_eq / C2;
        } else {
            if (seriesFixedCharge === null) {
                seriesFixedCharge = C_eq * initialVoltage;
            }
            Q_eq = seriesFixedCharge;
            V1 = Q_eq / C1;
            V2 = Q_eq / C2;
            V_eq = V1 + V2;
        }
        
        const formulaText = document.getElementById('formula-text');
        if (formulaText) {
            formulaText.innerHTML = currentLang === 'ar' 
                ? `السعة المكافئة: 1/C<sub>eq</sub> = 1/C<sub>1</sub> + 1/C<sub>2</sub> &rArr; C<sub>eq</sub> = ${C_eq.toFixed(2)} pF`
                : `Eq. Capacitance: 1/C<sub>eq</sub> = 1/C<sub>1</sub> + 1/C<sub>2</sub> &rArr; C<sub>eq</sub> = ${C_eq.toFixed(2)} pF`;
        }
        
        return {
            type: 'series',
            C1, C2, C_eq,
            Q_eq, V_eq, V1, V2,
            Q_k: Q_eq, // map for general compatibility
            voltage: V_eq // map for general compatibility
        };
    } else if (activeExperiment === 'parallel') {
        const C1 = (EPSILON_0 * k1 * A1) / (5.0 * 100);
        const C2 = (EPSILON_0 * k2 * A2) / (5.0 * 100);
        const C_eq = C1 + C2;
        
        let Q_eq, V_eq, Q1, Q2;
        if (isBatteryConnected) {
            V_eq = initialVoltage;
            Q1 = C1 * V_eq;
            Q2 = C2 * V_eq;
            Q_eq = Q1 + Q2;
            parallelFixedCharge = Q_eq;
        } else {
            if (parallelFixedCharge === null) {
                parallelFixedCharge = C_eq * initialVoltage;
            }
            Q_eq = parallelFixedCharge;
            V_eq = Q_eq / C_eq;
            Q1 = C1 * V_eq;
            Q2 = C2 * V_eq;
        }
        
        const formulaText = document.getElementById('formula-text');
        if (formulaText) {
            formulaText.innerHTML = currentLang === 'ar' 
                ? `السعة المكافئة: C<sub>eq</sub> = C<sub>1</sub> + C<sub>2</sub> = ${C_eq.toFixed(2)} pF`
                : `Eq. Capacitance: C<sub>eq</sub> = C<sub>1</sub> + C<sub>2</sub> = ${C_eq.toFixed(2)} pF`;
        }
        
        return {
            type: 'parallel',
            C1, C2, C_eq,
            Q_eq, V_eq, Q1, Q2,
            Q_k: Q_eq, // map for general compatibility
            voltage: V_eq // map for general compatibility
        };
    } else {
        const C0 = (EPSILON_0 * plateArea) / (plateSeparation * 100);
        const x = insertionPercent / 100;
        const C_k = C0 * (1 + (k - 1) * x);

        let Q_k, V_k;
        if (isBatteryConnected) {
            V_k = initialVoltage;
            Q_k = C_k * V_k;
            fixedCharge = Q_k;
        } else {
            if (fixedCharge === null) {
                fixedCharge = C_k * initialVoltage;
            }
            Q_k = fixedCharge;
            V_k = Q_k / C_k;
        }

        const E_origin = (V_k * 1000) / plateSeparation;
        const E_k_dielectric = E_origin / k;
        const E_d = E_origin - E_k_dielectric;
        const E_displayed = x > 0 ? E_k_dielectric : E_origin;

        const formulaText = document.getElementById('formula-text');
        if (formulaText) {
            if (simulationMode === 'molecule') {
                const e_val = initialVoltage * 200;
                const maxSeparation = 32;
                const separation = (initialVoltage / 15.0) * maxSeparation;
                const ed_val = (separation / maxSeparation) * e_val * 0.4;
                const ek_val = e_val - ed_val;
                if (initialVoltage === 0) {
                    formulaText.innerHTML = `E<sub>k</sub> = E = 0 V/m`;
                } else {
                    formulaText.innerHTML = `E<sub>k</sub> = E - E<sub>d</sub> &rArr; ${Math.round(ek_val)} = ${Math.round(e_val)} - ${Math.round(ed_val)} V/m`;
                }
            } else {
                if (x === 0) {
                    formulaText.innerHTML = `E<sub>k</sub> = E = ${Math.round(E_origin)} V/m`;
                } else {
                    formulaText.innerHTML = `E<sub>k</sub> = E - E<sub>d</sub> &rArr; ${Math.round(E_k_dielectric)} = ${Math.round(E_origin)} - ${Math.round(E_d)} V/m`;
                }
            }
        }

        return {
            type: 'dielectric',
            C0: C0,
            C_k: C_k,
            Q_k: Q_k,
            V_k: V_k,
            voltage: V_k,
            E_k: E_displayed,
            E_origin: E_origin,
            E_d: E_d,
            x: x
        };
    }
}


function updateSliderLabels() {
    // Sliders removed from HTML - handled on canvas
}

// Handle sizing canvas
function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
}

window.addEventListener('resize', resizeCanvas);

function getMousePos(e) {
    const rect = canvas.getBoundingClientRect();
    let clientX = e.clientX;
    let clientY = e.clientY;
    
    if (e.touches && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
    } else if (e.changedTouches && e.changedTouches.length > 0) {
        clientX = e.changedTouches[0].clientX;
        clientY = e.changedTouches[0].clientY;
    }
    
    return {
        x: clientX - rect.left,
        y: clientY - rect.top,
        clientX: clientX,
        clientY: clientY
    };
}

function getDielectricBounds(w, h) {
    const gap = 40 + (plateSeparation - 3) * 12;
    const centerY = h / 2;
    const topPlateY = centerY - gap / 2;
    const bottomPlateY = centerY + gap / 2;
    const plateWidth = 200 + (plateArea - 100) * 0.7;
    const plateStartX = (w * 0.58) - (plateWidth / 2);
    const xRatio = insertionPercent / 100;
    const dielectricStartX = plateStartX - plateWidth + (xRatio * plateWidth);
    
    // Bounding box includes the grip handle to the left (26px wide) plus some touch padding
    const handleW = 26;
    const touchPaddingY = 20; // 20px padding above and below for easier touch targeting
    
    return {
        x1: dielectricStartX - handleW - 10,
        x2: dielectricStartX + plateWidth + 10,
        y1: Math.min(centerY - 22.5, topPlateY) - touchPaddingY,
        y2: Math.max(centerY + 22.5, bottomPlateY) + touchPaddingY
    };
}

function getTopPlateBounds(w, h) {
    const gap = 40 + (plateSeparation - 3) * 12;
    const centerY = h / 2;
    const topPlateY = centerY - gap / 2;
    const plateWidth = 200 + (plateArea - 100) * 0.7;
    const plateStartX = (w * 0.58) - (plateWidth / 2);
    const plateThk = 14;
    return {
        x1: plateStartX,
        x2: plateStartX + plateWidth,
        y1: topPlateY - plateThk - 18,
        y2: topPlateY + 5
    };
}

function getRightEdgeBounds(w, h) {
    const gap = 40 + (plateSeparation - 3) * 12;
    const centerY = h / 2;
    const topPlateY = centerY - gap / 2;
    const bottomPlateY = centerY + gap / 2;
    const plateWidth = 200 + (plateArea - 100) * 0.7;
    const plateStartX = (w * 0.58) - (plateWidth / 2);
    const plateEndX = plateStartX + plateWidth;
    return {
        x1: plateEndX - 15,
        x2: plateEndX + 15,
        y1: topPlateY - 15,
        y2: bottomPlateY + 15
    };
}

function getSwitchBounds(w, h) {
    if (activeExperiment === 'series' || activeExperiment === 'parallel') {
        const centerY = h / 2 - 30;
        return {
            x: w * 0.15,
            y: centerY + 45,
            r: 20
        };
    }
    if (simulationMode === 'molecule') {
        const plateStartX = w * 0.15;
        const wireLeftX = plateStartX - 18;
        const switchY = 320 + 7;
        const switchGapY = switchY - 22;
        return {
            x: wireLeftX,
            y: switchGapY + 7,
            r: 20
        };
    } else {
        const gap = 40 + (plateSeparation - 3) * 12;
        const centerY = h / 2;
        const bottomPlateY = centerY + gap / 2;
        const switchY = bottomPlateY + 14 / 2; // plateThk = 14
        const switchGapY = switchY - 22;
        const plateWidth = 200 + (plateArea - 100) * 0.7;
        const plateStartX = (w * 0.58) - (plateWidth / 2);
        const wireLeftX = plateStartX - 18;
        return {
            x: wireLeftX,
            y: switchGapY + 7,
            r: 20
        };
    }
}

function getVoltageSliderBounds(w, h) {
    if (simulationMode === 'molecule') {
        const sliderX = w - 35;
        const sliderY = 70;
        const sliderH = 240;
        return {
            x1: sliderX - 20,
            x2: sliderX + 20,
            y1: sliderY,
            y2: sliderY + sliderH
        };
    } else {
        const batW = 80, batH = 36;
        const batX = w * 0.58 - batW / 2;
        const batY = h - batH - 10;
        const vSliderX = batX + batW + 25;
        const vSliderY = batY - 10;
        const vSliderH = batH + 20;
        return {
            x1: vSliderX - 15,
            x2: vSliderX + 15,
            y1: vSliderY,
            y2: vSliderY + vSliderH
        };
    }
}


// --- NEW FUNCTIONS FOR LABELS, AVOMETER, AND METHODS ---

function drawPointerLabel(ctx, text, targetX, targetY, labelX, labelY, align = 'center') {
    ctx.save();
    
    // 1. Draw pointer line (elegant thin neon blue line)
    ctx.strokeStyle = 'rgba(0, 210, 255, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(targetX, targetY);
    ctx.lineTo(labelX, labelY);
    ctx.stroke();
    
    // 2. Draw target anchor dot
    ctx.fillStyle = '#00d2ff';
    ctx.beginPath();
    ctx.arc(targetX, targetY, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Subtle anchor glow
    ctx.fillStyle = 'rgba(0, 210, 255, 0.3)';
    ctx.beginPath();
    ctx.arc(targetX, targetY, 6, 0, Math.PI * 2);
    ctx.fill();
    
    // 3. Draw text pill
    ctx.font = 'bold 10.5px Tajawal, Outfit, sans-serif';
    const textWidth = ctx.measureText(text).width;
    const paddingX = 8;
    const paddingY = 4;
    const pillW = textWidth + paddingX * 2;
    const pillH = 18;
    
    let pillX = labelX - pillW / 2;
    if (align === 'left') pillX = labelX;
    else if (align === 'right') pillX = labelX - pillW;
    
    const pillY = labelY - pillH / 2;
    
    // Glassmorphic pill body (dark slate-blue with neon blue border)
    ctx.fillStyle = 'rgba(17, 24, 35, 0.9)';
    ctx.strokeStyle = 'rgba(0, 210, 255, 0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 5);
    ctx.fill();
    ctx.stroke();
    
    // Text inside pill
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, pillX + pillW / 2, pillY + pillH / 2 + 1);
    
    ctx.restore();
}

function drawAvometerWires(ctx, redStartX, redStartY, redEndX, redEndY, blackStartX, blackStartY, blackEndX, blackEndY) {
    ctx.save();
    ctx.lineCap = 'round';
    
    // RED wire
    const redCtrlX = (redStartX + redEndX) / 2 + 50;
    const redCtrlY = Math.max(redStartY, redEndY) + 60;
    
    // Red wire shadow
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(redStartX, redStartY + 2);
    ctx.quadraticCurveTo(redCtrlX, redCtrlY + 2, redEndX, redEndY + 2);
    ctx.stroke();
    
    // Red wire body
    ctx.strokeStyle = '#d32f2f';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(redStartX, redStartY);
    ctx.quadraticCurveTo(redCtrlX, redCtrlY, redEndX, redEndY);
    ctx.stroke();
    
    // Red wire inner highlight
    ctx.strokeStyle = '#ff8a80';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(redStartX, redStartY);
    ctx.quadraticCurveTo(redCtrlX, redCtrlY, redEndX, redEndY);
    ctx.stroke();
    
    // Red probe tip
    ctx.fillStyle = '#b71c1c';
    ctx.beginPath();
    ctx.arc(redEndX, redEndY, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(redEndX, redEndY, 1.5, 0, Math.PI * 2);
    ctx.fill();
    
    // BLACK wire
    const blackCtrlX = (blackStartX + blackEndX) / 2 + 30;
    const blackCtrlY = Math.max(blackStartY, blackEndY) + 40;
    
    // Black wire shadow
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(blackStartX, blackStartY + 2);
    ctx.quadraticCurveTo(blackCtrlX, blackCtrlY + 2, blackEndX, blackEndY + 2);
    ctx.stroke();
    
    // Black wire body
    ctx.strokeStyle = '#212121';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(blackStartX, blackStartY);
    ctx.quadraticCurveTo(blackCtrlX, blackCtrlY, blackEndX, blackEndY);
    ctx.stroke();
    
    // Black wire inner highlight
    ctx.strokeStyle = '#757575';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(blackStartX, blackStartY);
    ctx.quadraticCurveTo(blackCtrlX, blackCtrlY, blackEndX, blackEndY);
    ctx.stroke();
    
    // Black probe tip
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(blackEndX, blackEndY, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(blackEndX, blackEndY, 1.5, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
}

function drawAvometer(ctx, x, y, w, h, voltage) {
    ctx.save();
    
    // 1. Draw outer body (sleek dark cyberpunk box with rounded corners and neon blue border)
    ctx.fillStyle = 'rgba(17, 24, 35, 0.95)';
    ctx.strokeStyle = 'rgba(0, 210, 255, 0.7)';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 12);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    
    // 2. Draw device name/brand
    ctx.font = 'bold 8px Outfit, sans-serif';
    ctx.fillStyle = '#00d2ff';
    ctx.textAlign = 'center';
    ctx.fillText('AVOMETER DMM-80', x + w / 2, y + 12);
    
    // 3. Draw LCD screen background (dark glassy teal/cyan)
    const lcdX = x + 10;
    const lcdY = y + 20;
    const lcdW = w - 20;
    const lcdH = 34;
    
    ctx.fillStyle = 'rgba(10, 24, 24, 0.9)';
    ctx.strokeStyle = 'rgba(0, 210, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(lcdX, lcdY, lcdW, lcdH, 4);
    ctx.fill();
    ctx.stroke();
    
    // Neon glow for LCD display
    ctx.shadowColor = 'rgba(38, 198, 218, 0.5)';
    ctx.shadowBlur = 6;
    ctx.fillStyle = '#26c6da';
    ctx.font = '700 16px Outfit, sans-serif';
    ctx.textAlign = 'right';
    
    const formattedV = voltage.toFixed(1);
    ctx.fillText(formattedV, lcdX + lcdW - 15, lcdY + lcdH / 2 + 6);
    
    // Unit 'V' on screen
    ctx.font = '600 10px Outfit, sans-serif';
    ctx.fillText('V', lcdX + lcdW - 4, lcdY + lcdH / 2 + 5);
    ctx.shadowBlur = 0;
    
    // 4. Dial in the center
    const dialX = x + w / 2;
    const dialY = y + 74;
    const dialR = 16;
    
    // Outer dial track
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = 'rgba(0, 210, 255, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(dialX, dialY, dialR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    
    // Dial knob
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(dialX, dialY, dialR - 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Pointer line pointing to V⎓
    ctx.strokeStyle = '#00d2ff';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(dialX, dialY);
    ctx.lineTo(dialX + Math.cos(-Math.PI/3) * (dialR - 4), dialY + Math.sin(-Math.PI/3) * (dialR - 4));
    ctx.stroke();
    
    // Dial labels
    ctx.font = 'bold 7px sans-serif';
    ctx.fillStyle = '#ff9f43';
    ctx.fillText('V⎓', dialX + 18, dialY - 10);
    ctx.fillStyle = '#9e9e9e';
    ctx.fillText('V~', dialX - 22, dialY - 10);
    ctx.fillText('Ω', dialX - 20, dialY + 12);
    ctx.fillText('A⎓', dialX + 18, dialY + 12);
    
    // 5. Lead ports at the bottom
    const portY = y + h - 18;
    const portSpacing = 22;
    const portLabels = ['COM', 'VΩ', 'mA'];
    const portColors = ['#151515', '#b71c1c', '#151515'];
    
    for (let i = 0; i < 3; i++) {
        const portX = x + w / 2 + (i - 1) * portSpacing;
        
        ctx.fillStyle = portColors[i];
        ctx.strokeStyle = 'rgba(0, 210, 255, 0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(portX, portY, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(portX, portY, 2, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.font = 'bold 6.5px Outfit, sans-serif';
        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'center';
        ctx.fillText(portLabels[i], portX, portY + 10);
    }
    
    ctx.restore();
}

// DOM panel functions removed - all rendering is on canvas

function drawSwitchComponent(x, y, isOpen, gapSize = 14) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = 2.5;
    
    // Draw open/closed blade
    ctx.beginPath();
    if (isOpen) {
        // Tilted switch blade (neon orange)
        ctx.strokeStyle = '#ff9f43';
        ctx.moveTo(x, y + gapSize);
        ctx.lineTo(x - 12, y - 2);
    } else {
        // Closed switch blade (neon green)
        ctx.strokeStyle = '#2ecc71';
        ctx.moveTo(x, y + gapSize);
        ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Terminal dots
    [y, y + gapSize].forEach((dy, idx) => {
        ctx.beginPath();
        ctx.arc(x, dy, 4, 0, Math.PI * 2);
        if (isOpen) {
            ctx.fillStyle = idx === 0 ? '#ef4444' : '#475569';
        } else {
            ctx.fillStyle = '#2ecc71';
        }
        ctx.fill();
        ctx.strokeStyle = '#111823';
        ctx.lineWidth = 1;
        ctx.stroke();
    });
    ctx.restore();
}

function drawCapacitorInfoCard(ctx, x, y, title, C, V, Q, lang) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Draw Title (glowing cyan)
    ctx.font = 'bold 12px Tajawal, Outfit, sans-serif';
    ctx.fillStyle = '#00d2ff';
    ctx.shadowColor = 'rgba(0, 210, 255, 0.4)';
    ctx.shadowBlur = 4;
    ctx.fillText(title, x, y);
    ctx.shadowBlur = 0;
    
    // Draw metrics (slate subtext)
    ctx.font = '600 9.5px Outfit, Tajawal, sans-serif';
    ctx.fillStyle = '#94a3b8';
    
    const textC = `C = ${C.toFixed(2)} pF`;
    const textV = `V = ${V.toFixed(1)} V`;
    const textQ = `Q = ${Q.toFixed(1)} pC`;
    
    ctx.fillText(textC, x, y + 14);
    ctx.fillText(textV, x, y + 26);
    ctx.fillText(textQ, x, y + 38);
    
    ctx.restore();
}

function drawBattery(x, y, w, h, voltage) {
    ctx.save();
    // 1. Casing Shadow
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 3;
    
    // 2. Body gradient
    const bodyGrad = ctx.createLinearGradient(x, y, x, y + h);
    bodyGrad.addColorStop(0, '#334155');
    bodyGrad.addColorStop(0.3, '#0f172a');
    bodyGrad.addColorStop(1, '#020617');
    
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = isBatteryConnected ? 'rgba(0, 210, 255, 0.4)' : '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    
    // 3. Colored terminal caps
    // Negative Cap (Left)
    const capNegGrad = ctx.createLinearGradient(x, y, x + 15, y);
    capNegGrad.addColorStop(0, '#1e3a8a');
    capNegGrad.addColorStop(1, '#3b82f6');
    ctx.fillStyle = capNegGrad;
    ctx.beginPath(); ctx.roundRect(x + 2, y + 2, 12, h - 4, [6, 0, 0, 6]); ctx.fill();
    
    // Positive Cap (Right)
    const capPosGrad = ctx.createLinearGradient(x + w - 15, y, x + w, y);
    capPosGrad.addColorStop(0, '#ef4444');
    capPosGrad.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = capPosGrad;
    ctx.beginPath(); ctx.roundRect(x + w - 14, y + 2, 12, h - 4, [0, 6, 6, 0]); ctx.fill();
    
    // Terminal Posts (Brass cylinders)
    const brassGrad = ctx.createLinearGradient(x, y, x, y + 8);
    brassGrad.addColorStop(0, '#ffe082');
    brassGrad.addColorStop(0.5, '#d97706');
    brassGrad.addColorStop(1, '#78350f');
    
    // Left terminal
    ctx.fillStyle = brassGrad;
    ctx.beginPath(); ctx.roundRect(x + 5, y - 4, 6, 5, 1); ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.ellipse(x + 8, y - 4, 3, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    
    // Right terminal
    ctx.fillStyle = brassGrad;
    ctx.beginPath(); ctx.roundRect(x + w - 11, y - 4, 6, 5, 1); ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.ellipse(x + w - 8, y - 4, 3, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    
    // Labels
    ctx.fillStyle = '#93c5fd';
    ctx.font = 'bold 11px Outfit, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('-', x + 8, y + h / 2);
    
    ctx.fillStyle = '#fca5a5';
    ctx.fillText('+', x + w - 8, y + h / 2);
    
    // Center Label
    ctx.fillStyle = '#ffe082';
    ctx.font = 'bold 9px Outfit, sans-serif';
    ctx.fillText('ELITE', x + w / 2, y + h / 2 - 6);
    
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 7px Outfit, sans-serif';
    ctx.fillText('12V CELL', x + w / 2, y + h / 2 + 6);
    
    ctx.restore();
}

// Draw the loop
function drawGeneralMode(ctx, w, h, timestamp, physics) {
    const x = physics.x;

    const gap = 40 + (plateSeparation - 3) * 12;
    const topPlateY    = (h / 2) - (gap / 2);
    const bottomPlateY = (h / 2) + (gap / 2);
    const plateWidth    = 200 + (plateArea - 100) * 0.7;
    const plateStartX   = (w * 0.58) - (plateWidth / 2);
    const plateEndX     = plateStartX + plateWidth;
    const plateThk      = 14;

    // --- SCENE BACKGROUND ---
    const bgGrad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h));
    bgGrad.addColorStop(0, '#141f32');
    bgGrad.addColorStop(1, '#05080f');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle radial glow centered on the plates
    const centerGlow = ctx.createRadialGradient(w * 0.58, h / 2, 10, w * 0.58, h / 2, w * 0.55);
    centerGlow.addColorStop(0, 'rgba(0, 210, 255, 0.07)');
    centerGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = centerGlow;
    ctx.fillRect(0, 0, w, h);

    // Fine grid lines
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.035)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < w; gx += 32) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
    }
    for (let gy = 0; gy < h; gy += 32) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
    }
    ctx.restore();

    // --- DIELECTRIC SLAB (drawn entirely, no clip mask) ---
    const dielectricH = gap - 4;
    const dielectricW = plateWidth;
    const dielectricStartX = plateStartX - dielectricW + (x * dielectricW);
    const dielectricEndX   = dielectricStartX + dielectricW;

    ctx.save();
    // Glass-like slab body
    const slabGrad = ctx.createLinearGradient(dielectricStartX, 0, dielectricEndX, 0);
    slabGrad.addColorStop(0,   'rgba(120, 200, 255, 0.08)');
    slabGrad.addColorStop(0.1, 'rgba(150, 210, 255, 0.22)');
    slabGrad.addColorStop(0.5, 'rgba(180, 220, 255, 0.14)');
    slabGrad.addColorStop(0.9, 'rgba(150, 210, 255, 0.22)');
    slabGrad.addColorStop(1,   'rgba(120, 200, 255, 0.08)');
    ctx.fillStyle = slabGrad;
    ctx.beginPath();
    ctx.roundRect(dielectricStartX, topPlateY + 2, dielectricW, dielectricH, 4);
    ctx.fill();

    // Glass edge highlights
    ctx.strokeStyle = 'rgba(180, 225, 255, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(dielectricStartX, topPlateY + 2, dielectricW, dielectricH, 4);
    ctx.stroke();

    // Top/bottom edge bright lines for glass refraction
    const edgeHighlight = ctx.createLinearGradient(dielectricStartX, 0, dielectricEndX, 0);
    edgeHighlight.addColorStop(0, 'rgba(255,255,255,0)');
    edgeHighlight.addColorStop(0.2, 'rgba(255,255,255,0.55)');
    edgeHighlight.addColorStop(0.8, 'rgba(255,255,255,0.55)');
    edgeHighlight.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = edgeHighlight;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(dielectricStartX + 2, topPlateY + 3);
    ctx.lineTo(dielectricEndX - 2,   topPlateY + 3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(dielectricStartX + 2, bottomPlateY - 3);
    ctx.lineTo(dielectricEndX - 2,   bottomPlateY - 3);
    ctx.stroke();

    // Label inside slab
    ctx.font = 'bold 11px Outfit, Tajawal, sans-serif';
    ctx.fillStyle = 'rgba(180, 225, 255, 0.75)';
    ctx.textAlign = 'center';
    ctx.fillText(currentLang === 'ar' ? 'لوح العازل' : 'Dielectric',
        dielectricStartX + dielectricW / 2, topPlateY + dielectricH / 2 + 4);

    // Beautiful grip handle on the left side of the dielectric slab
    const centerY = h / 2;
    const handleW = 26;
    const handleH = Math.max(45, gap - 10); // responsive but has a minimum height of 45px for touch
    const handleY = centerY - handleH / 2;
    const handleStartX = dielectricStartX - handleW;
    const isDielectricHovered = hoveredElement === 'dielectric' || activeDrag === 'dielectric';
    
    ctx.save();
    
    // Draw glow if hovered/active
    if (isDielectricHovered) {
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = 'rgba(212, 175, 55, 0.85)';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.roundRect(handleStartX - 1.5, handleY - 1.5, handleW + 3, handleH + 3, [11, 0, 0, 11]);
        ctx.stroke();
        ctx.shadowBlur = 0; // reset shadow
    }
    
    // Shadow for depth
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetX = -2;
    
    // Gradient for metallic neon orange look
    const handleGrad = ctx.createLinearGradient(handleStartX, handleY, dielectricStartX, handleY);
    handleGrad.addColorStop(0, '#d8580c');
    handleGrad.addColorStop(0.3, '#ff9f43');
    handleGrad.addColorStop(0.7, '#ea580c');
    handleGrad.addColorStop(1, '#7a2000');
    ctx.fillStyle = handleGrad;
    
    // Draw handle shape (rounded on the left, flat on the right joining the slab)
    ctx.beginPath();
    ctx.roundRect(handleStartX, handleY, handleW + 2, handleH, [10, 0, 0, 10]);
    ctx.fill();
    ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; // reset shadow
    
    // Border highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // Ribbed grip lines
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.lineWidth = 1.5;
    for (let rx = handleStartX + 6; rx < handleStartX + handleW - 6; rx += 4) {
        ctx.beginPath();
        ctx.moveTo(rx, handleY + 8);
        ctx.lineTo(rx, handleY + handleH - 8);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.moveTo(rx + 1, handleY + 8);
        ctx.lineTo(rx + 1, handleY + handleH - 8);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
    }
    
    // Left-right arrow indicator on the handle to show drag direction
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('↔', handleStartX + handleW / 2, centerY);
    ctx.restore();

    ctx.restore();

    // --- METALLIC CAPACITOR PLATES ---
    function drawPlate(py, isTop) {
        ctx.save();
        ctx.shadowColor = isBatteryConnected ? 'rgba(198,40,40,0.5)' : 'rgba(30,30,30,0.5)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = isTop ? 4 : -4;

        const pg = ctx.createLinearGradient(plateStartX, py - plateThk, plateStartX, py);
        if (isTop) {
            pg.addColorStop(0, '#1e293b');
            pg.addColorStop(0.25, '#475569');
            pg.addColorStop(0.55, '#94a3b8');
            pg.addColorStop(0.8, '#64748b');
            pg.addColorStop(1, '#334155');
        } else {
            pg.addColorStop(0, '#334155');
            pg.addColorStop(0.2, '#64748b');
            pg.addColorStop(0.45, '#94a3b8');
            pg.addColorStop(0.75, '#475569');
            pg.addColorStop(1, '#1e293b');
        }
        ctx.fillStyle = pg;
        ctx.beginPath();
        if (isTop) {
            ctx.roundRect(plateStartX, py - plateThk, plateWidth, plateThk, [4, 4, 0, 0]);
        } else {
            ctx.roundRect(plateStartX, py, plateWidth, plateThk, [0, 0, 4, 4]);
        }
        ctx.fill();

        ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
        const specY = isTop ? py - plateThk + 3 : py + 3;
        const specGrad = ctx.createLinearGradient(plateStartX, 0, plateEndX, 0);
        specGrad.addColorStop(0,   'rgba(255,255,255,0)');
        specGrad.addColorStop(0.3, 'rgba(255,255,255,0.45)');
        specGrad.addColorStop(0.7, 'rgba(255,255,255,0.45)');
        specGrad.addColorStop(1,   'rgba(255,255,255,0)');
        ctx.fillStyle = specGrad;
        ctx.fillRect(plateStartX, specY, plateWidth, 3);
        ctx.restore();
    }

    drawPlate(topPlateY, true);
    drawPlate(bottomPlateY, false);

    // --- CHARGE SYMBOLS ON PLATES ---
    const numCharges = Math.max(3, Math.round(physics.Q_k * 0.12));
    const stepX = plateWidth / (numCharges + 1);

    for (let i = 1; i <= numCharges; i++) {
        const cx = plateStartX + i * stepX;

        // Circular charge badge — top plate (positive, red)
        ctx.save();
        ctx.shadowColor = 'rgba(198,40,40,0.6)';
        ctx.shadowBlur = 8;
        ctx.fillStyle = 'rgba(198,40,40,0.25)';
        ctx.beginPath();
        ctx.arc(cx, topPlateY - plateThk / 2, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.font = 'bold 10px sans-serif';
        ctx.fillStyle = '#ff6b6b';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('+', cx, topPlateY - plateThk / 2);

        // Bottom plate (negative, blue)
        ctx.save();
        ctx.shadowColor = 'rgba(21,101,192,0.6)';
        ctx.shadowBlur = 8;
        ctx.fillStyle = 'rgba(21,101,192,0.25)';
        ctx.beginPath();
        ctx.arc(cx, bottomPlateY + plateThk / 2, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.font = 'bold 12px sans-serif';
        ctx.fillStyle = '#64b5f6';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('−', cx, bottomPlateY + plateThk / 2);
    }

    // --- ELECTRIC FIELD LINES & ANIMATED ARROWS ---
    flowParticles.forEach(p => { p.y += p.speed; if (p.y > 1.0) p.y = 0; });

    const lineCount = Math.max(2, Math.round(physics.E_origin / 400));
    const stepXField = plateWidth / (lineCount + 1);

    for (let i = 1; i <= lineCount; i++) {
        const lx = plateStartX + i * stepXField;
        const inDielectric = (lx >= dielectricStartX && lx <= dielectricEndX && x > 0.01);

        if (inDielectric) {
            // Draw Net Field Ek pointing DOWN (blue) from positive plate to negative plate
            drawFieldLine(lx, topPlateY, bottomPlateY, '#64b5f6', 'rgba(100, 181, 246, 0.35)', timestamp, i, 'down');

            // Draw Dielectric Field Ed pointing UP (green) from positive dielectric charges (bottom) to negative dielectric charges (top)
            const edX = lx + stepXField / 2;
            if (edX >= dielectricStartX && edX <= dielectricEndX && edX < plateEndX) {
                drawFieldLine(edX, topPlateY, bottomPlateY, '#81c784', 'rgba(129, 199, 132, 0.35)', timestamp, i + 20, 'up');
            }
        } else {
            // Region outside dielectric: Draw External Field E pointing DOWN (red)
            drawFieldLine(lx, topPlateY, bottomPlateY, '#ff6b6b', 'rgba(255, 107, 107, 0.35)', timestamp, i, 'down');
        }
    }

    // --- DRAW CHARGES INSIDE DIELECTRIC (exactly 4 charges for nonpolar mode) ---
    if (dielectricType === 'nonpolar') {
        const overlapStart = Math.max(plateStartX, dielectricStartX);
        const overlapEnd   = Math.min(plateEndX,   dielectricEndX);
        const overlapW = overlapEnd - overlapStart;

        const chargesInside = [];

        nonPolarCharges.forEach(charge => {
            const xCurrent = dielectricStartX + charge.relX * dielectricW;
            const yRand = topPlateY + 2 + charge.relY * dielectricH;

            let t = 0;
            if (xCurrent >= plateStartX) {
                // Smooth polarization transition as it enters the plates
                t = Math.min(1.0, (xCurrent - plateStartX) / 30.0);
            }
            // Scale polarization by the presence of electric field (voltage)
            const fieldFactor = Math.min(1.0, physics.voltage / 2.0); // fully aligned at >= 2V
            t = t * fieldFactor;

            // Target positions when fully aligned
            let xTarget = xCurrent;
            let yTarget = yRand;

            if (overlapW > 0) {
                xTarget = overlapStart + (charge.typeIndex === 0 ? 0.35 : 0.65) * overlapW;
                yTarget = charge.isPlus ? (bottomPlateY - 14) : (topPlateY + 14);
            }

            const xFinal = xCurrent * (1 - t) + xTarget * t;
            const yFinal = yRand * (1 - t) + yTarget * t;

            chargesInside.push({
                x: xFinal,
                y: yFinal,
                isPlus: charge.isPlus
            });
        });

        // Draw the 4 charges (always visible, polarize dynamically, styled to match plate poles exactly)
        chargesInside.forEach(ch => {
            // Draw matching background circular badge
            ctx.save();
            ctx.shadowColor = ch.isPlus ? 'rgba(198,40,40,0.6)' : 'rgba(21,101,192,0.6)';
            ctx.shadowBlur = 8;
            ctx.fillStyle = ch.isPlus ? 'rgba(198,40,40,0.25)' : 'rgba(21,101,192,0.25)';
            ctx.beginPath();
            ctx.arc(ch.x, ch.y, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            // Draw matching charge sign
            ctx.save();
            ctx.font = ch.isPlus ? 'bold 10px sans-serif' : 'bold 12px sans-serif';
            ctx.fillStyle = ch.isPlus ? '#ff6b6b' : '#64b5f6';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(ch.isPlus ? '+' : '−', ch.x, ch.y);
            ctx.restore();
        });
    }

    // --- MOLECULES (inside dielectric, only for polar mode) ---
    if (dielectricType === 'polar') {
        molecules.forEach(mol => {
            const molX = dielectricStartX + mol.relX * dielectricW;
            const molY = topPlateY + 2 + mol.relY * dielectricH;
            
            if (molX > -20 && molX < w + 20) {
                const isInsidePlates = (molX >= plateStartX && molX <= plateEndX);
                const localE = isInsidePlates ? physics.E_origin : 0;
                
                if (isInsidePlates) {
                    const targetAngle = -Math.PI / 2;
                    const alignForce = Math.min(1.0, localE / 3000);
                    let diff = targetAngle - mol.angle;
                    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
                    mol.angle += diff * alignForce * 0.1;
                    mol.angle += (1.0 - alignForce) * (Math.sin(timestamp * 0.01 + mol.relX * 100) * 0.03);
                } else {
                    // Thermal rotation when outside plates
                    mol.angle += (Math.random() - 0.5) * 0.05 + 0.01;
                }
                drawDipole(molX, molY, mol.angle);
            }
        });
    }

    // Induced surface charges at dielectric boundaries (only where overlapping capacitor plates)
    // + (red) facing the negative bottom plate, − (blue) facing the positive top plate
    const overlapStart = Math.max(plateStartX, dielectricStartX);
    const overlapEnd   = Math.min(plateEndX,   dielectricEndX);
    const overlapW = overlapEnd - overlapStart;
    if (overlapW > 15 && x > 0.01) {
        const numInduced = Math.max(3, Math.round(overlapW / 24));
        const stepI = overlapW / (numInduced + 1);
        for (let i = 1; i <= numInduced; i++) {
            const ix = overlapStart + i * stepI;
            ctx.save();

            // Induced + on bottom surface (red) facing negative plate
            ctx.shadowColor = 'rgba(198,40,40,0.5)'; ctx.shadowBlur = 5;
            ctx.fillStyle = '#ff6b6b';
            ctx.font = 'bold 11px sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('+', ix, bottomPlateY - 9);

            // Induced − on top surface (blue) facing positive plate
            ctx.shadowColor = 'rgba(21,101,192,0.5)'; ctx.shadowBlur = 5;
            ctx.fillStyle = '#64b5f6';
            ctx.fillText('−', ix, topPlateY + 9);

            ctx.restore();
        }
    }

    // --- WIRES & BATTERY ---
    const batW = 80, batH = 36;
    const batX = w * 0.58 - batW / 2;
    const batY = h - batH - 10;

    const wireRightX = plateEndX + 18;
    const wireLeftX  = plateStartX - 18;

    function drawWire(pts) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        // 1. Draw outer black insulation
        ctx.beginPath();
        pts.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]));
        ctx.lineWidth = 6.5;
        ctx.strokeStyle = '#0c111d';
        ctx.stroke();

        // 2. Glow back-shadow
        if (isBatteryConnected && initialVoltage > 0.1) {
            ctx.beginPath();
            pts.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]));
            ctx.lineWidth = 6.5;
            ctx.strokeStyle = 'rgba(234, 88, 12, 0.15)';
            ctx.stroke();
        }

        // 3. Draw inner copper core
        ctx.beginPath();
        pts.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]));
        ctx.lineWidth = 2.8;
        ctx.strokeStyle = isBatteryConnected ? '#ea580c' : '#475569';
        ctx.stroke();
        ctx.restore();
    }

    // + wire: right cap → right column → top plate right end
    drawWire([
        [batX + batW, batY + batH / 2],
        [wireRightX, batY + batH / 2],
        [wireRightX, topPlateY - plateThk / 2],
        [plateEndX, topPlateY - plateThk / 2]
    ]);

    // − wire: left cap → left column → bottom plate left end (or switch)
    const switchY = bottomPlateY + plateThk / 2;
    const switchGapY = switchY - 22;

    if (isBatteryConnected) {
        drawWire([
            [batX, batY + batH / 2],
            [wireLeftX, batY + batH / 2],
            [wireLeftX, bottomPlateY + plateThk / 2],
            [plateStartX, bottomPlateY + plateThk / 2]
        ]);
        drawSwitchComponent(wireLeftX, switchGapY, false, 14);
    } else {
        drawWire([
            [batX, batY + batH / 2],
            [wireLeftX, batY + batH / 2],
            [wireLeftX, switchGapY]
        ]);
        drawWire([
            [plateStartX, switchY],
            [wireLeftX, switchY],
            [wireLeftX, switchGapY + 14]
        ]);
        drawSwitchComponent(wireLeftX, switchGapY, true, 14);
    }

    // --- AVOMETER (MEASURING CAPACITOR VOLTAGE) ---
    const avoW = 85, avoH = 120;
    const avoX = w * 0.22 - avoW / 2;
    const avoY = h - avoH - 12;
    
    const blackStartX = avoX + avoW / 2 - 22;
    const blackStartY = avoY + avoH - 18;
    const blackEndX = plateStartX + 30;
    const blackEndY = bottomPlateY + plateThk;
    
    const redStartX = avoX + avoW / 2;
    const redStartY = avoY + avoH - 18;
    const redEndX = plateEndX - 30;
    const redEndY = topPlateY - plateThk;
    
    drawAvometerWires(ctx, redStartX, redStartY, redEndX, redEndY, blackStartX, blackStartY, blackEndX, blackEndY);
    drawAvometer(ctx, avoX, avoY, avoW, avoH, physics.voltage);

    // --- BATTERY BOX ---
    ctx.save();
    ctx.shadowColor = isBatteryConnected ? 'rgba(184,149,71,0.4)' : 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 16;

    const bodyGrad = ctx.createLinearGradient(batX, batY, batX, batY + batH);
    bodyGrad.addColorStop(0, '#2e2920');
    bodyGrad.addColorStop(0.5, '#1e1c16');
    bodyGrad.addColorStop(1, '#2e2920');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = isBatteryConnected ? 'rgba(184,149,71,0.6)' : 'rgba(80,75,65,0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(batX, batY, batW, batH, 6);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    if (isBatteryConnected) {
        const fluidLevel = initialVoltage === 0 ? 0 : Math.abs(physics.voltage / initialVoltage);
        const fluidW = (batW - 26) * Math.min(fluidLevel, 1.0);
        const fluidX = batX + 13 + (batW - 26 - fluidW) / 2;
        const fluidGrad = ctx.createLinearGradient(fluidX, batY, fluidX, batY + batH);
        fluidGrad.addColorStop(0, 'rgba(198,40,40,0.8)');
        fluidGrad.addColorStop(0.5, 'rgba(255,100,80,0.9)');
        fluidGrad.addColorStop(1, 'rgba(198,40,40,0.8)');
        ctx.fillStyle = fluidGrad;
        ctx.shadowColor = 'rgba(255,80,60,0.5)';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.roundRect(fluidX, batY + 5, fluidW, batH - 10, 3);
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    const glossG = ctx.createLinearGradient(batX, batY, batX, batY + batH * 0.5);
    glossG.addColorStop(0, 'rgba(255,255,255,0.15)');
    glossG.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glossG;
    ctx.beginPath();
    ctx.roundRect(batX + 2, batY + 2, batW - 4, batH * 0.45, [5, 5, 0, 0]);
    ctx.fill();

    const capG = ctx.createLinearGradient(batX, batY, batX, batY + batH);
    capG.addColorStop(0, '#e6c060');
    capG.addColorStop(0.5, '#b89030');
    capG.addColorStop(1, '#7a5c10');
    ctx.fillStyle = capG;
    ctx.beginPath(); ctx.roundRect(batX, batY, 12, batH, [6, 0, 0, 6]); ctx.fill();
    ctx.beginPath(); ctx.roundRect(batX + batW - 12, batY, 12, batH, [0, 6, 6, 0]); ctx.fill();
    ctx.beginPath(); ctx.roundRect(batX + batW, batY + batH/2 - 5, 4, 10, [0, 3, 3, 0]); ctx.fill();

    ctx.shadowColor = 'rgba(255,80,80,0.7)'; ctx.shadowBlur = 6;
    ctx.fillStyle = '#ff6b6b'; ctx.font = 'bold 13px Outfit, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('+', batX + batW - 6, batY + batH / 2);
    ctx.shadowColor = 'rgba(80,150,255,0.7)';
    ctx.fillStyle = '#64b5f6';
    ctx.fillText('−', batX + 6, batY + batH / 2);
    ctx.shadowBlur = 0;

    ctx.font = '700 10px Tajawal, sans-serif';
    ctx.fillStyle = '#a0956a';
    ctx.fillText(currentLang === 'ar' ? 'بطارية' : 'Battery', batX + batW / 2, batY + batH / 2);
    ctx.restore();

    // ==========================================
    // --- ON-CANVAS INTERACTIVE CONTROLS ---
    // (Reduced: only separation + dielectric slab)
    // ==========================================

    // 3) BATTERY VOLTAGE SLIDER
    const vSliderX = batX + batW + 25;
    const vSliderY = batY - 10;
    const vSliderH = batH + 20;

    ctx.save();
    // Voltage text
    ctx.font = 'bold 10px Tajawal, Outfit, sans-serif';
    ctx.fillStyle = '#c7bca1';
    ctx.textAlign = 'center';
    ctx.fillText(initialVoltage.toFixed(1) + ' V', vSliderX, vSliderY - 8);

    // Track
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.beginPath();
    ctx.roundRect(vSliderX - 3, vSliderY, 6, vSliderH, 3);
    ctx.fill();

    // Knob Y
    const vPct = (initialVoltage - 2.0) / (15.0 - 2.0);
    const knobY = vSliderY + vSliderH - vPct * vSliderH;

    // Active track
    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.roundRect(vSliderX - 3, knobY, 6, vSliderY + vSliderH - knobY, 3);
    ctx.fill();

    // Knob
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(vSliderX, knobY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.restore();

    // 4) INTERACTIVE HANDLES ON CAPACITOR PLATES
    
    // Separation drag handle on top plate (Y-axis)
    const isTopPlateActive = hoveredElement === 'topPlate' || activeDrag === 'topPlate';
    if (isTopPlateActive) {
        ctx.save();
        ctx.fillStyle = '#d4af37';
        ctx.shadowColor = 'rgba(212, 175, 55, 0.8)';
        ctx.shadowBlur = 8;
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('↕', plateStartX + plateWidth / 2, topPlateY - plateThk - 10);
        ctx.restore();
    }

    // Area drag handle on right edge of plates (X-axis)
    const isRightEdgeActive = hoveredElement === 'rightEdge' || activeDrag === 'rightEdge';
    if (isRightEdgeActive) {
        ctx.save();
        ctx.fillStyle = '#d4af37';
        ctx.shadowColor = 'rgba(212, 175, 55, 0.8)';
        ctx.shadowBlur = 8;
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('↔', plateEndX + 12, centerY);
        
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(plateEndX, topPlateY - plateThk);
        ctx.lineTo(plateEndX, bottomPlateY + plateThk);
        ctx.stroke();
        ctx.restore();
    }

    // Switch hover highlight
    const isSwitchHovered = hoveredElement === 'switch';
    if (isSwitchHovered) {
        ctx.save();
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(wireLeftX, switchGapY + 7, 15, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }


}

function draw(timestamp) {
    if (activeExperiment === 'faraday' || activeExperiment === 'nonpolar') {
        requestAnimationFrame(draw);
        return;
    }

    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    ctx.clearRect(0, 0, w, h);

    const physics = updatePhysicsValues();

    if (activeExperiment === 'series') {
        drawSeriesMode(ctx, w, h, timestamp, physics);
    } else if (activeExperiment === 'parallel') {
        drawParallelMode(ctx, w, h, timestamp, physics);
    } else {
        if (simulationMode === 'molecule') {
            drawMoleculeMode(ctx, w, h, timestamp, physics);
        } else {
            drawGeneralMode(ctx, w, h, timestamp, physics);
        }
    }

    requestAnimationFrame(draw);
}

function drawMultiLineText(ctx, text, x, y, lineHeight, color, font, align = 'center') {
    ctx.save();
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    const lines = text.split('\n');
    lines.forEach((line, i) => {
        ctx.fillText(line, x, y + i * lineHeight);
    });
    ctx.restore();
}

function drawTextbookArrow(ctx, x, y1, y2, color, label, labelSide) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.2;

    // draw line
    ctx.beginPath();
    ctx.moveTo(x, y1);
    ctx.lineTo(x, y2);
    ctx.stroke();

    // draw arrow head
    const headSize = 5.5;
    const direction = Math.sign(y2 - y1);
    ctx.beginPath();
    ctx.moveTo(x, y2);
    ctx.lineTo(x - headSize, y2 - headSize * 1.6 * direction);
    ctx.lineTo(x + headSize, y2 - headSize * 1.6 * direction);
    ctx.fill();

    // draw label
    ctx.font = 'italic bold 13.5px Outfit, Tajawal, sans-serif';
    ctx.textAlign = labelSide === 'left' ? 'right' : 'left';
    ctx.textBaseline = 'middle';
    const labelX = x + (labelSide === 'left' ? -8 : 8);
    ctx.fillText(label, labelX, (y1 + y2) / 2);
    ctx.restore();
}

function drawMoleculeMode(ctx, w, h, timestamp, physics) {
    // --- SCENE BACKGROUND ---
    const bgGrad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h));
    bgGrad.addColorStop(0, '#141f32');
    bgGrad.addColorStop(1, '#05080f');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle background grid
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.015)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < w; gx += 40) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
    }
    for (let gy = 0; gy < h; gy += 40) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
    }
    ctx.restore();

    // --- FIGURE FRAME BOX (Textbook Style) ---
    const boxW = 340;
    const boxH = 340;
    const boxX = w / 2 - boxW / 2;
    const boxY = 40;

    ctx.save();
    ctx.fillStyle = '#111823'; // Dark cyberpunk panel
    ctx.strokeStyle = 'rgba(0, 210, 255, 0.5)'; // Neon blue border
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.rect(boxX, boxY, boxW, boxH);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // --- CONSTANTS FOR LAYOUT ---
    const topPlateY = boxY + 70;
    const bottomPlateY = boxY + boxH - 70;
    const plateWidth = 200;
    const plateStartX = w / 2 - plateWidth / 2;
    const plateThk = 15;
    const centerX = w / 2;
    const centerY = boxY + boxH / 2; // 210

    // --- PLATE WIRES (Textbook Figure Terminals) ---
    ctx.save();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    // Top vertical wire
    ctx.beginPath();
    ctx.moveTo(centerX, topPlateY);
    ctx.lineTo(centerX, boxY);
    ctx.stroke();
    // Bottom vertical wire
    ctx.beginPath();
    ctx.moveTo(centerX, bottomPlateY + plateThk);
    ctx.lineTo(centerX, boxY + boxH);
    ctx.stroke();
    ctx.restore();

    // --- METALLIC PLATES (Figure 8 Style) ---
    function drawTextbookPlate(py) {
        ctx.save();
        ctx.fillStyle = '#1e293b'; // Sleek dark grey
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.rect(plateStartX, py, plateWidth, plateThk);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }
    drawTextbookPlate(topPlateY);
    drawTextbookPlate(bottomPlateY);

    // --- PLATE INNER SURFACE CHARGES & MOLECULE STRETCH ---
    const separation = (initialVoltage / 15.0) * 35; // Maximum separation is 35px

    if (initialVoltage > 0.1) {
        const numCharges = 8;
        const stepX = (plateWidth - 30) / (numCharges - 1);
        
        ctx.save();
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        for (let i = 0; i < numCharges; i++) {
            const cx = plateStartX + 15 + i * stepX;
            // Positive charge under top plate
            ctx.fillStyle = '#ef4444';
            ctx.fillText('+', cx, topPlateY + plateThk + 12);
            
            // Negative charge above bottom plate (blue)
            ctx.fillStyle = '#3b82f6';
            ctx.fillText('−', cx, bottomPlateY - 12);
        }
        ctx.restore();
    }

    // --- CENTRAL MOLECULE (DIPOLE) ---
    if (initialVoltage <= 0.1) {
        // Fig 8-a: Uncharged, circular molecule
        const r = 28;
        ctx.save();
        ctx.fillStyle = 'rgba(148, 163, 184, 0.2)'; // Holographic slate
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.8)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Bright red nucleus dot in center
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 3.5, 0, Math.PI * 2);
        ctx.fill();

        // Uncharged sign (plus-minus) next to nucleus
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('±', centerX - 14, centerY + 14);
        ctx.restore();
    } else {
        // Fig 8-b: Charged, stretched oval molecule
        const rx = 24;
        const ry = 28 + separation * 0.5;
        
        ctx.save();
        ctx.fillStyle = 'rgba(148, 163, 184, 0.2)';
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.8)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Bright red nucleus dot in center
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 3.5, 0, Math.PI * 2);
        ctx.fill();

        // Displaced charges on the left side of the molecule (textbook Figure 8-b style)
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        // Negative sign top-left (blue)
        ctx.fillStyle = '#3b82f6';
        ctx.fillText('−', centerX - 11, centerY - ry * 0.45);
        // Positive sign bottom-left (red)
        ctx.fillStyle = '#ef4444';
        ctx.fillText('+', centerX - 11, centerY + ry * 0.45);
        ctx.restore();
    }

    // --- ELECTRIC FIELDS (E, Ed, Ek) ---
    if (initialVoltage > 0.1) {
        // External field E: left side pointing down (red)
        drawTextbookArrow(ctx, centerX - 75, topPlateY + plateThk + 18, bottomPlateY - 18, '#ef4444', 'E', 'left');
        
        // Dielectric internal field Ed: middle-right pointing up (green)
        const ry = 28 + separation * 0.5;
        drawTextbookArrow(ctx, centerX + 35, centerY + ry * 0.55, centerY - ry * 0.55, '#2ecc71', 'Ed', 'right');
        
        // Net field Ek: right side pointing down (cyan)
        drawTextbookArrow(ctx, centerX + 75, topPlateY + plateThk + 18, bottomPlateY - 18, '#00d2ff', 'Ek', 'right');
    }

    // --- FIGURE CAPTION (Textbook Style inside the box at the bottom) ---
    const caption = initialVoltage <= 0.1 ? translations[currentLang].label_fig8a : translations[currentLang].label_fig8b;
    drawMultiLineText(ctx, caption, centerX, boxY + boxH - 35, 18, '#e2e8f0', '700 13.5px Tajawal, Outfit, sans-serif', 'center');

    // --- VERTICAL NEON SLIDER (Touch Controller on Canvas Right Edge) ---
    const sliderX = w - 35;
    const sliderY = 70;
    const sliderH = 240;

    ctx.save();
    // Track background
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.roundRect(sliderX - 3, sliderY, 6, sliderH, 3);
    ctx.fill();

    // Fill track
    const vPct = initialVoltage / 15.0;
    const knobY = sliderY + sliderH - vPct * sliderH;
    ctx.fillStyle = '#00d2ff';
    ctx.beginPath();
    ctx.roundRect(sliderX - 3, knobY, 6, sliderY + sliderH - knobY, 3);
    ctx.fill();

    // Knob
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#00d2ff';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(sliderX, knobY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Slider Label
    ctx.font = 'bold 11px Outfit, Tajawal, sans-serif';
    ctx.fillStyle = '#00d2ff';
    ctx.textAlign = 'center';
    ctx.shadowBlur = 0;
    ctx.fillText(initialVoltage.toFixed(1) + ' V', sliderX, sliderY - 15);
    ctx.fillText(currentLang === 'ar' ? 'جهد / شحن' : 'Voltage', sliderX, sliderY + sliderH + 18);
    ctx.restore();

    // --- PULSING TUTORIAL PROMPT ---
    if (initialVoltage === 0) {
        ctx.save();
        ctx.font = '500 13px Tajawal, Outfit, sans-serif';
        ctx.fillStyle = `rgba(0, 210, 255, ${0.65 + 0.35 * Math.sin(timestamp * 0.005)})`;
        ctx.textAlign = 'center';
        ctx.fillText(currentLang === 'ar' ? 'المس واسحب الجزيء للتمديد أو انقر لتغيير الحالة ↕' : 'Touch and drag molecule to stretch or tap to toggle ↕', w / 2, 23);
        ctx.restore();
    }
}

// --- Field line with animated arrow ---
function drawFieldLine(lx, y1, y2, arrowColor, lineColor, timestamp, idx, direction) {
    ctx.save();
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 1.8;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(lx, y1);
    ctx.lineTo(lx, y2);
    ctx.stroke();
    ctx.setLineDash([]);

    const speed = 0.0012;
    const offset = (idx * 0.31) % 1.0;
    let t = (timestamp * speed + offset) % 1.0;
    if (direction === 'up') t = 1.0 - t;

    const ay = y1 + t * (y2 - y1);
    const arrowSize = 5;

    ctx.shadowColor = arrowColor;
    ctx.shadowBlur = 8;
    ctx.fillStyle = arrowColor;
    ctx.beginPath();
    if (direction === 'down') {
        ctx.moveTo(lx,             ay);
        ctx.lineTo(lx - arrowSize, ay - arrowSize * 1.5);
        ctx.lineTo(lx + arrowSize, ay - arrowSize * 1.5);
    } else {
        ctx.moveTo(lx,             ay);
        ctx.lineTo(lx - arrowSize, ay + arrowSize * 1.5);
        ctx.lineTo(lx + arrowSize, ay + arrowSize * 1.5);
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.restore();
}

// Draw dipole (polar molecule)
function drawDipole(x, y, angle) {
    const rX = 11, rY = 6;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    ctx.shadowColor = 'rgba(180,220,255,0.5)';
    ctx.shadowBlur = 8;
    const dGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, rX);
    dGrad.addColorStop(0, 'rgba(160,210,255,0.28)');
    dGrad.addColorStop(1, 'rgba(80,150,220,0.08)');
    ctx.fillStyle = dGrad;
    ctx.strokeStyle = 'rgba(130,190,255,0.6)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, rX, rY, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ff6b6b';
    ctx.fillText('+', 5, 0);
    ctx.fillStyle = '#64b5f6';
    ctx.fillText('−', -5, 0);
    ctx.restore();
}

// Draw non-polar molecule
function drawNonPolarMolecule(x, y, separation) {
    const radius = 8;
    ctx.save();

    if (separation < 1.5) {
        ctx.shadowColor = 'rgba(180,220,255,0.4)';
        ctx.shadowBlur = 7;
        const ng = ctx.createRadialGradient(x - 2, y - 2, 1, x, y, radius);
        ng.addColorStop(0, 'rgba(200,225,255,0.35)');
        ng.addColorStop(1, 'rgba(80,130,200,0.08)');
        ctx.fillStyle = ng;
        ctx.strokeStyle = 'rgba(140,190,255,0.55)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        
        ctx.font = 'bold 9px sans-serif';
        ctx.fillStyle = 'rgba(200,210,230,0.7)';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('±', x, y);
    } else {
        const rX = radius;
        const rY = radius + separation * 0.35;
        ctx.translate(x, y);
        ctx.shadowColor = 'rgba(180,220,255,0.5)';
        ctx.shadowBlur = 9;
        const pg = ctx.createRadialGradient(0, 0, 1, 0, 0, rY);
        pg.addColorStop(0, 'rgba(190,220,255,0.32)');
        pg.addColorStop(1, 'rgba(60,120,200,0.06)');
        ctx.fillStyle = pg;
        ctx.strokeStyle = 'rgba(140,190,255,0.65)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, rX, rY, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#64b5f6';
        ctx.fillText('−', 0, -separation * 0.55);
        ctx.fillStyle = '#ff6b6b';
        ctx.fillText('+', 0,  separation * 0.55);
    }
    ctx.restore();
}

function updateVoltageFromMouse(mouseY, yMin, yMax) {
    const pct = Math.max(0, Math.min(1, (yMax - mouseY) / (yMax - yMin)));
    initialVoltage = 0.0 + pct * 15.0;
    updatePhysicsValues();
}

function updateBatteryStatusDOM() {
    const statusTag = document.getElementById('battery-status-tag');
    if (statusTag) {
        const textSpan = statusTag.querySelector('[data-key]');
        if (textSpan) {
            if (isBatteryConnected) {
                statusTag.className = 'status-indicator connected';
                textSpan.setAttribute('data-key', 'status_connected');
            } else {
                statusTag.className = 'status-indicator disconnected';
                textSpan.setAttribute('data-key', 'status_disconnected');
            }
        }
    }
    translatePage();
}

function handleStart(e) {
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    
    const pos = getMousePos(e);
    const mouseX = pos.x;
    const mouseY = pos.y;

    if (activeExperiment === 'series') {
        const centerY = h / 2 - 30;
        const sliderY = centerY + 110;
        const s1X = w * 0.52;
        const s2X = w * 0.78;

        // k1 Slider click (width of slider is 100, so we check +-60px radius for touch target comfort)
        if (pos.x >= s1X - 60 && pos.x <= s1X + 60 && pos.y >= sliderY - 15 && pos.y <= sliderY + 15) {
            activeDrag = 'k1Slider';
            dragStartX = pos.x;
            dragStartVal = k1;
            e.preventDefault();
            return;
        }
        // k2 Slider click
        if (pos.x >= s2X - 60 && pos.x <= s2X + 60 && pos.y >= sliderY - 15 && pos.y <= sliderY + 15) {
            activeDrag = 'k2Slider';
            dragStartX = pos.x;
            dragStartVal = k2;
            e.preventDefault();
            return;
        }

        const sw = getSwitchBounds(w, h);
        const distSw = Math.sqrt((mouseX - sw.x) * (mouseX - sw.x) + (mouseY - sw.y) * (mouseY - sw.y));
        if (distSw <= sw.r) {
            isBatteryConnected = !isBatteryConnected;
            if (!isBatteryConnected) {
                const values = updatePhysicsValues();
                seriesFixedCharge = values.Q_eq;
            }
            updatePhysicsValues();
            updateBatteryStatusDOM();
            e.preventDefault();
            return;
        }
        
        const vSlider = getVoltageSliderBounds(w, h);
        if (mouseX >= vSlider.x1 && mouseX <= vSlider.x2 &&
            mouseY >= vSlider.y1 && mouseY <= vSlider.y2) {
            activeDrag = 'voltageSlider';
            dragStartY = pos.y;
            dragStartVal = initialVoltage;
            updateVoltageFromMouse(mouseY, vSlider.y1, vSlider.y2);
            e.preventDefault();
            return;
        }
        
        const topPlate1 = getTopPlateBounds1(w, h);
        if (mouseX >= topPlate1.x1 && mouseX <= topPlate1.x2 &&
            mouseY >= topPlate1.y1 && mouseY <= topPlate1.y2) {
            activeDrag = 'topPlate1';
            dragStartY = pos.y;
            dragStartVal = d1;
            e.preventDefault();
            return;
        }
        
        const topPlate2 = getTopPlateBounds2(w, h);
        if (mouseX >= topPlate2.x1 && mouseX <= topPlate2.x2 &&
            mouseY >= topPlate2.y1 && mouseY <= topPlate2.y2) {
            activeDrag = 'topPlate2';
            dragStartY = pos.y;
            dragStartVal = d2;
            e.preventDefault();
            return;
        }
        
        e.preventDefault();
        return;
    } else if (activeExperiment === 'parallel') {
        const centerY = h / 2 - 30;
        const sliderY = centerY + 110;
        const s1X = w * 0.52;
        const s2X = w * 0.78;

        // k1 Slider click
        if (pos.x >= s1X - 60 && pos.x <= s1X + 60 && pos.y >= sliderY - 15 && pos.y <= sliderY + 15) {
            activeDrag = 'k1Slider';
            dragStartX = pos.x;
            dragStartVal = k1;
            e.preventDefault();
            return;
        }
        // k2 Slider click
        if (pos.x >= s2X - 60 && pos.x <= s2X + 60 && pos.y >= sliderY - 15 && pos.y <= sliderY + 15) {
            activeDrag = 'k2Slider';
            dragStartX = pos.x;
            dragStartVal = k2;
            e.preventDefault();
            return;
        }

        const sw = getSwitchBounds(w, h);
        const distSw = Math.sqrt((mouseX - sw.x) * (mouseX - sw.x) + (mouseY - sw.y) * (mouseY - sw.y));
        if (distSw <= sw.r) {
            isBatteryConnected = !isBatteryConnected;
            if (!isBatteryConnected) {
                const values = updatePhysicsValues();
                parallelFixedCharge = values.Q_eq;
            }
            updatePhysicsValues();
            updateBatteryStatusDOM();
            e.preventDefault();
            return;
        }
        
        const vSlider = getVoltageSliderBounds(w, h);
        if (mouseX >= vSlider.x1 && mouseX <= vSlider.x2 &&
            mouseY >= vSlider.y1 && mouseY <= vSlider.y2) {
            activeDrag = 'voltageSlider';
            dragStartY = pos.y;
            dragStartVal = initialVoltage;
            updateVoltageFromMouse(mouseY, vSlider.y1, vSlider.y2);
            e.preventDefault();
            return;
        }
        
        const rightEdge1 = getRightEdgeBounds1(w, h);
        if (mouseX >= rightEdge1.x1 && mouseX <= rightEdge1.x2 &&
            mouseY >= rightEdge1.y1 && mouseY <= rightEdge1.y2) {
            activeDrag = 'rightEdge1';
            dragStartX = pos.x;
            dragStartVal = A1;
            e.preventDefault();
            return;
        }
        
        const rightEdge2 = getRightEdgeBounds2(w, h);
        if (mouseX >= rightEdge2.x1 && mouseX <= rightEdge2.x2 &&
            mouseY >= rightEdge2.y1 && mouseY <= rightEdge2.y2) {
            activeDrag = 'rightEdge2';
            dragStartX = pos.x;
            dragStartVal = A2;
            e.preventDefault();
            return;
        }
        
        e.preventDefault();
        return;
    }
    
    if (simulationMode === 'molecule') {
        // Molecule Mode Interactive Controls
        
        // 1) Voltage Slider
        const vSlider = getVoltageSliderBounds(w, h);
        if (mouseX >= vSlider.x1 && mouseX <= vSlider.x2 &&
            mouseY >= vSlider.y1 && mouseY <= vSlider.y2) {
            activeDrag = 'voltageSlider';
            dragStartY = pos.y;
            dragStartVal = initialVoltage;
            updateVoltageFromMouse(mouseY, vSlider.y1, vSlider.y2);
            e.preventDefault();
            return;
        }
        
        // 2) Molecule Stretch Drag (touch/drag anywhere on canvas outside slider)
        activeDrag = 'moleculeStretch';
        dragStartX = mouseX;
        dragStartY = mouseY;
        dragStartVal = initialVoltage;
        
        e.preventDefault();
        return;
    } else {
        // General Mode Interactive Controls
        
        // 3) Switch
        const sw = getSwitchBounds(w, h);
        const distSw = Math.sqrt((mouseX - sw.x) * (mouseX - sw.x) + (mouseY - sw.y) * (mouseY - sw.y));
        if (distSw <= sw.r) {
            isBatteryConnected = !isBatteryConnected;
            if (!isBatteryConnected) {
                const values = updatePhysicsValues();
                fixedCharge = values.Q_k;
            }
            updatePhysicsValues();
            updateBatteryStatusDOM();
            e.preventDefault();
            return;
        }
        
        // 5) Voltage Slider
        const vSlider = getVoltageSliderBounds(w, h);
        if (mouseX >= vSlider.x1 && mouseX <= vSlider.x2 &&
            mouseY >= vSlider.y1 && mouseY <= vSlider.y2) {
            activeDrag = 'voltageSlider';
            dragStartY = pos.y;
            dragStartVal = initialVoltage;
            updateVoltageFromMouse(mouseY, vSlider.y1, vSlider.y2);
            e.preventDefault();
            return;
        }
        
        // 6) Right Edge
        const rightEdge = getRightEdgeBounds(w, h);
        if (mouseX >= rightEdge.x1 && mouseX <= rightEdge.x2 &&
            mouseY >= rightEdge.y1 && mouseY <= rightEdge.y2) {
            activeDrag = 'rightEdge';
            dragStartX = pos.x;
            dragStartVal = plateArea;
            e.preventDefault();
            return;
        }
        
        // 7) Top Plate
        const topPlate = getTopPlateBounds(w, h);
        if (mouseX >= topPlate.x1 && mouseX <= topPlate.x2 &&
            mouseY >= topPlate.y1 && mouseY <= topPlate.y2) {
            activeDrag = 'topPlate';
            dragStartY = pos.y;
            dragStartVal = plateSeparation;
            e.preventDefault();
            return;
        }
        
        // 8) Dielectric Slab
        const diel = getDielectricBounds(w, h);
        if (mouseX >= diel.x1 && mouseX <= diel.x2 &&
            mouseY >= diel.y1 && mouseY <= diel.y2) {
            activeDrag = 'dielectric';
            dragStartX = pos.x;
            dragStartVal = insertionPercent;
            e.preventDefault();
            return;
        }
    }
}

function handleMove(e) {
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    
    const pos = getMousePos(e);
    const mouseX = pos.x;
    const mouseY = pos.y;
    
    window.currentMouseX = mouseX;
    window.currentMouseY = mouseY;
    
    if (activeDrag) {
        if (activeDrag === 'dielectric') {
            canvas.style.cursor = 'grabbing';
            const plateWidth = 200 + (plateArea - 100) * 0.7;
            const deltaX = pos.x - dragStartX;
            const deltaPercent = (deltaX / plateWidth) * 100;
            let newPercent = Math.round(dragStartVal + deltaPercent);
            insertionPercent = Math.max(0, Math.min(100, newPercent));
            updatePhysicsValues();
        } else if (activeDrag === 'topPlate') {
            canvas.style.cursor = 'ns-resize';
            const deltaY = pos.y - dragStartY;
            const deltaSeparation = -(deltaY / 12);
            let newSeparation = dragStartVal + deltaSeparation;
            plateSeparation = Math.max(3.0, Math.min(10.0, newSeparation));
            updatePhysicsValues();
        } else if (activeDrag === 'rightEdge') {
            canvas.style.cursor = 'ew-resize';
            const deltaX = pos.x - dragStartX;
            const deltaArea = deltaX / 0.7;
            let newArea = dragStartVal + deltaArea;
            plateArea = Math.max(100, Math.min(400, Math.round(newArea)));
            updatePhysicsValues();
        } else if (activeDrag === 'voltageSlider') {
            canvas.style.cursor = 'ns-resize';
            const vSlider = getVoltageSliderBounds(w, h);
            updateVoltageFromMouse(mouseY, vSlider.y1, vSlider.y2);
        } else if (activeDrag === 'moleculeStretch') {
            canvas.style.cursor = 'grabbing';
            const deltaY = dragStartY - mouseY;
            const sensitivity = 0.08;
            let newVal = dragStartVal + deltaY * sensitivity;
            initialVoltage = Math.max(0.0, Math.min(15.0, newVal));
            updatePhysicsValues();
        } else if (activeDrag === 'topPlate1') {
            canvas.style.cursor = 'ns-resize';
            const deltaY = pos.y - dragStartY;
            const deltaSeparation = -(deltaY / 10);
            let newSeparation = dragStartVal + deltaSeparation;
            d1 = Math.max(3.0, Math.min(10.0, newSeparation));
            updatePhysicsValues();
        } else if (activeDrag === 'topPlate2') {
            canvas.style.cursor = 'ns-resize';
            const deltaY = pos.y - dragStartY;
            const deltaSeparation = -(deltaY / 10);
            let newSeparation = dragStartVal + deltaSeparation;
            d2 = Math.max(3.0, Math.min(10.0, newSeparation));
            updatePhysicsValues();
        } else if (activeDrag === 'rightEdge1') {
            canvas.style.cursor = 'ew-resize';
            const deltaX = pos.x - dragStartX;
            const deltaArea = deltaX / 0.3;
            let newArea = dragStartVal + deltaArea;
            A1 = Math.max(100, Math.min(400, Math.round(newArea)));
            updatePhysicsValues();
        } else if (activeDrag === 'rightEdge2') {
            canvas.style.cursor = 'ew-resize';
            const deltaX = pos.x - dragStartX;
            const deltaArea = deltaX / 0.3;
            let newArea = dragStartVal + deltaArea;
            A2 = Math.max(100, Math.min(400, Math.round(newArea)));
            updatePhysicsValues();
        } else if (activeDrag === 'k1Slider') {
            canvas.style.cursor = 'ew-resize';
            const deltaX = pos.x - dragStartX;
            const deltaK = (deltaX / 100) * 9;
            let newK = dragStartVal + deltaK;
            k1 = Math.max(1.0, Math.min(10.0, newK));
            seriesFixedCharge = null;
            parallelFixedCharge = null;
            updatePhysicsValues();
        } else if (activeDrag === 'k2Slider') {
            canvas.style.cursor = 'ew-resize';
            const deltaX = pos.x - dragStartX;
            const deltaK = (deltaX / 100) * 9;
            let newK = dragStartVal + deltaK;
            k2 = Math.max(1.0, Math.min(10.0, newK));
            seriesFixedCharge = null;
            parallelFixedCharge = null;
            updatePhysicsValues();
        }
        e.preventDefault();
    } else {
        let hover = 'default';
        hoveredElement = null;
        
        if (activeExperiment === 'series') {
            if (Math.sqrt((mouseX - getSwitchBounds(w, h).x) * (mouseX - getSwitchBounds(w, h).x) +
                                (mouseY - getSwitchBounds(w, h).y) * (mouseY - getSwitchBounds(w, h).y)) <= getSwitchBounds(w, h).r) {
                hover = 'pointer';
                hoveredElement = 'switch';
            } else if (mouseX >= getVoltageSliderBounds(w, h).x1 && mouseX <= getVoltageSliderBounds(w, h).x2 &&
                       mouseY >= getVoltageSliderBounds(w, h).y1 && mouseY <= getVoltageSliderBounds(w, h).y2) {
                hover = 'pointer';
                hoveredElement = 'voltageSlider';
            } else if (mouseX >= getTopPlateBounds1(w, h).x1 && mouseX <= getTopPlateBounds1(w, h).x2 &&
                       mouseY >= getTopPlateBounds1(w, h).y1 && mouseY <= getTopPlateBounds1(w, h).y2) {
                hover = 'ns-resize';
                hoveredElement = 'topPlate1';
            } else if (mouseX >= getTopPlateBounds2(w, h).x1 && mouseX <= getTopPlateBounds2(w, h).x2 &&
                       mouseY >= getTopPlateBounds2(w, h).y1 && mouseY <= getTopPlateBounds2(w, h).y2) {
                hover = 'ns-resize';
                hoveredElement = 'topPlate2';
            }
        } else if (activeExperiment === 'parallel') {
            if (Math.sqrt((mouseX - getSwitchBounds(w, h).x) * (mouseX - getSwitchBounds(w, h).x) +
                                (mouseY - getSwitchBounds(w, h).y) * (mouseY - getSwitchBounds(w, h).y)) <= getSwitchBounds(w, h).r) {
                hover = 'pointer';
                hoveredElement = 'switch';
            } else if (mouseX >= getVoltageSliderBounds(w, h).x1 && mouseX <= getVoltageSliderBounds(w, h).x2 &&
                       mouseY >= getVoltageSliderBounds(w, h).y1 && mouseY <= getVoltageSliderBounds(w, h).y2) {
                hover = 'pointer';
                hoveredElement = 'voltageSlider';
            } else if (mouseX >= getRightEdgeBounds1(w, h).x1 && mouseX <= getRightEdgeBounds1(w, h).x2 &&
                       mouseY >= getRightEdgeBounds1(w, h).y1 && mouseY <= getRightEdgeBounds1(w, h).y2) {
                hover = 'ew-resize';
                hoveredElement = 'rightEdge1';
            } else if (mouseX >= getRightEdgeBounds2(w, h).x1 && mouseX <= getRightEdgeBounds2(w, h).x2 &&
                       mouseY >= getRightEdgeBounds2(w, h).y1 && mouseY <= getRightEdgeBounds2(w, h).y2) {
                hover = 'ew-resize';
                hoveredElement = 'rightEdge2';
            }
        } else {
            if (simulationMode === 'molecule') {
                const vSlider = getVoltageSliderBounds(w, h);
                if (mouseX >= vSlider.x1 && mouseX <= vSlider.x2 &&
                           mouseY >= vSlider.y1 && mouseY <= vSlider.y2) {
                    hover = 'pointer';
                    hoveredElement = 'voltageSlider';
                } else {
                    const boxW = 340;
                    const boxH = 340;
                    const boxX = w / 2 - boxW / 2;
                    const boxY = 40;
                    if (mouseX >= boxX && mouseX <= boxX + boxW &&
                        mouseY >= boxY && mouseY <= boxY + boxH) {
                        hover = 'grab';
                        hoveredElement = 'molecule';
                    }
                }
            } else {
                if (Math.sqrt((mouseX - getSwitchBounds(w, h).x) * (mouseX - getSwitchBounds(w, h).x) +
                                    (mouseY - getSwitchBounds(w, h).y) * (mouseY - getSwitchBounds(w, h).y)) <= getSwitchBounds(w, h).r) {
                    hover = 'pointer';
                    hoveredElement = 'switch';
                } else if (mouseX >= getVoltageSliderBounds(w, h).x1 && mouseX <= getVoltageSliderBounds(w, h).x2 &&
                           mouseY >= getVoltageSliderBounds(w, h).y1 && mouseY <= getVoltageSliderBounds(w, h).y2) {
                    hover = 'pointer';
                    hoveredElement = 'voltageSlider';
                } else if (mouseX >= getRightEdgeBounds(w, h).x1 && mouseX <= getRightEdgeBounds(w, h).x2 &&
                           mouseY >= getRightEdgeBounds(w, h).y1 && mouseY <= getRightEdgeBounds(w, h).y2) {
                    hover = 'ew-resize';
                    hoveredElement = 'rightEdge';
                } else if (mouseX >= getTopPlateBounds(w, h).x1 && mouseX <= getTopPlateBounds(w, h).x2 &&
                           mouseY >= getTopPlateBounds(w, h).y1 && mouseY <= getTopPlateBounds(w, h).y2) {
                    hover = 'ns-resize';
                    hoveredElement = 'topPlate';
                } else if (mouseX >= getDielectricBounds(w, h).x1 && mouseX <= getDielectricBounds(w, h).x2 &&
                           mouseY >= getDielectricBounds(w, h).y1 && mouseY <= getDielectricBounds(w, h).y2) {
                    hover = 'grab';
                    hoveredElement = 'dielectric';
                }
            }
        }
        

        canvas.style.cursor = hover;
    }
}

function handleEnd(e) {
    if (activeDrag === 'moleculeStretch' && e) {
        const pos = getMousePos(e);
        const dx = pos.x - dragStartX;
        const dy = pos.y - dragStartY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        // If movement is very small (less than 6 pixels), treat it as a tap/click
        if (dist < 6) {
            const rect = canvas.getBoundingClientRect();
            const w = rect.width;
            const boxW = 340;
            const boxX = w / 2 - boxW / 2;
            const boxY = 40;
            const boxH = 340;
            
            // Only toggle if tap is inside the textbook figure box
            if (pos.x >= boxX && pos.x <= boxX + boxW &&
                pos.y >= boxY && pos.y <= boxY + boxH) {
                if (initialVoltage < 7.5) {
                    initialVoltage = 15.0; // Charge (Fig 8-b)
                } else {
                    initialVoltage = 0.0;  // Uncharge (Fig 8-a)
                }
                updatePhysicsValues();
            }
        }
    }
    activeDrag = null;
    canvas.style.cursor = 'default';
}

canvas.addEventListener('mousedown', handleStart);
window.addEventListener('mousemove', handleMove);
window.addEventListener('mouseup', handleEnd);

canvas.addEventListener('touchstart', handleStart, { passive: false });
canvas.addEventListener('touchmove', handleMove, { passive: false });
canvas.addEventListener('touchend', handleEnd);

// --- BACKGROUND GOLD PARTICLES ---
function initBackgroundParticles() {
    const canvas = document.getElementById('bg-particles');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    const maxParticles = 50;
    
    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    
    window.addEventListener('resize', resize);
    resize();
    
    class GoldParticle {
        constructor() {
            this.reset();
            this.y = Math.random() * canvas.height;
        }
        
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = canvas.height + 20;
            this.size = Math.random() * 2.2 + 0.6;
            this.speedY = -(Math.random() * 0.6 + 0.15);
            this.speedX = Math.random() * 0.3 - 0.15;
            this.alpha = Math.random() * 0.5 + 0.1;
            this.fade = Math.random() * 0.002 + 0.001;
            this.hue = Math.random() * 12 + 37;
        }
        
        update() {
            this.y += this.speedY;
            this.x += this.speedX;
            this.alpha -= this.fade;
            this.speedX += Math.sin(this.y * 0.015) * 0.006;
            
            if (this.alpha <= 0 || this.y < -20 || this.x < -20 || this.x > canvas.width + 20) {
                this.reset();
            }
        }
        
        draw() {
            ctx.save();
            ctx.globalAlpha = this.alpha;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.shadowColor = `hsla(${this.hue}, 85%, 60%, 0.8)`;
            ctx.shadowBlur = this.size * 3.5;
            ctx.fillStyle = `hsla(${this.hue}, 90%, 75%, 1)`;
            ctx.fill();
            ctx.restore();
        }
    }
    
    for (let i = 0; i < maxParticles; i++) {
        particles.push(new GoldParticle());
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
        }
        requestAnimationFrame(animate);
    }
    
    animate();
}

// --- HELPER DRAWING METHODS FOR SERIES & PARALLEL ---

function drawDielectricSlabHelper(ctx, x, y, w, h, kValue) {
    ctx.save();
    
    // Choose color based on K
    let baseColor = 'rgba(0, 210, 255, 0.2)'; 
    let strokeColor = 'rgba(0, 210, 255, 0.6)';
    
    if (kValue > 5.0) { // Glass (6.0)
        baseColor = 'rgba(0, 220, 255, 0.25)';
        strokeColor = 'rgba(0, 220, 255, 0.7)';
    } else if (kValue > 3.0) { // Paper (3.5)
        baseColor = 'rgba(217, 119, 6, 0.2)'; 
        strokeColor = 'rgba(217, 119, 6, 0.6)';
    } else if (kValue > 1.1) { // Polyethylene (2.3)
        baseColor = 'rgba(34, 197, 94, 0.18)'; 
        strokeColor = 'rgba(34, 197, 94, 0.55)';
    }

    // 1. Shadow
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
    
    // 2. Slab Body Gradient
    const slabGrad = ctx.createLinearGradient(x, y, x + w, y + h);
    slabGrad.addColorStop(0, 'rgba(255,255,255,0.1)');
    slabGrad.addColorStop(0.3, baseColor);
    slabGrad.addColorStop(1, 'rgba(0,0,0,0.15)');
    
    ctx.fillStyle = slabGrad;
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 4);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    
    // 3. Bevel Highlights
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(x + 1, y + h - 1);
    ctx.lineTo(x + 1, y + 1);
    ctx.lineTo(x + w - 1, y + 1);
    ctx.stroke();
    
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.moveTo(x + 1, y + h - 1);
    ctx.lineTo(x + w - 1, y + h - 1);
    ctx.lineTo(x + w - 1, y + 1);
    ctx.stroke();

    // 4. Diagonal Glass Glare Shine
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.1, y);
    ctx.lineTo(x + w * 0.35, y);
    ctx.lineTo(x + w * 0.15, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
    
    // 5. Golden pull tab handle at the top
    const handleX = x + w / 2;
    const handleY = y;
    const hW = 18;
    const hH = 6;
    
    const brass = ctx.createLinearGradient(handleX - hW/2, handleY - hH, handleX + hW/2, handleY);
    brass.addColorStop(0, '#ffe082');
    brass.addColorStop(0.5, '#d97706');
    brass.addColorStop(1, '#78350f');
    ctx.fillStyle = brass;
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.roundRect(handleX - hW/2, handleY - hH, hW, hH, [2, 2, 0, 0]);
    ctx.fill();
    ctx.stroke();
    
    ctx.restore();
}

function drawPlateHelper(ctx, px, py, pw, pthk, isTop, isBatteryConnected) {
    ctx.save();
    ctx.shadowColor = isBatteryConnected ? 'rgba(198,40,40,0.4)' : 'rgba(30,30,30,0.4)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = isTop ? 3 : -3;

    const pg = ctx.createLinearGradient(px, py - pthk, px, py);
    if (isTop) {
        pg.addColorStop(0, '#1e293b');
        pg.addColorStop(0.25, '#475569');
        pg.addColorStop(0.55, '#94a3b8');
        pg.addColorStop(0.8, '#64748b');
        pg.addColorStop(1, '#334155');
    } else {
        pg.addColorStop(0, '#334155');
        pg.addColorStop(0.2, '#64748b');
        pg.addColorStop(0.45, '#94a3b8');
        pg.addColorStop(0.75, '#475569');
        pg.addColorStop(1, '#1e293b');
    }
    ctx.fillStyle = pg;
    ctx.beginPath();
    if (isTop) {
        ctx.roundRect(px, py - pthk, pw, pthk, [4, 4, 0, 0]);
    } else {
        ctx.roundRect(px, py, pw, pthk, [0, 0, 4, 4]);
    }
    ctx.fill();

    ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
    const specY = isTop ? py - pthk + 3 : py + 3;
    const specGrad = ctx.createLinearGradient(px, 0, px + pw, 0);
    specGrad.addColorStop(0,   'rgba(255,255,255,0)');
    specGrad.addColorStop(0.3, 'rgba(255,255,255,0.45)');
    specGrad.addColorStop(0.7, 'rgba(255,255,255,0.45)');
    specGrad.addColorStop(1,   'rgba(255,255,255,0)');
    ctx.fillStyle = specGrad;
    ctx.fillRect(px, specY, pw, 3);
    ctx.restore();
}

function drawPlateCharges(ctx, px, py, pw, pthk, isTop, count) {
    if (count <= 0) return;
    const stepX = pw / (count + 1);
    for (let i = 1; i <= count; i++) {
        const cx = px + i * stepX;
        ctx.save();
        if (isTop) {
            ctx.shadowColor = 'rgba(198,40,40,0.6)';
            ctx.shadowBlur = 8;
            ctx.fillStyle = 'rgba(198,40,40,0.25)';
            ctx.beginPath();
            ctx.arc(cx, py - pthk / 2, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            ctx.font = 'bold 9px sans-serif';
            ctx.fillStyle = '#ff6b6b';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('+', cx, py - pthk / 2);
        } else {
            ctx.shadowColor = 'rgba(21,101,192,0.6)';
            ctx.shadowBlur = 8;
            ctx.fillStyle = 'rgba(21,101,192,0.25)';
            ctx.beginPath();
            ctx.arc(cx, py + pthk / 2, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            ctx.font = 'bold 11px sans-serif';
            ctx.fillStyle = '#64b5f6';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('−', cx, py + pthk / 2);
        }
    }
}

// --- INTERACTIVE BOUNDS FOR SERIES & PARALLEL ---

function getTopPlateBounds1(w, h) {
    const centerY = h / 2 - 30;
    const gap1 = 25 + (d1 - 3) * 10;
    const topPlateY = centerY - gap1 / 2;
    const plateWidth = 120;
    const plateStartX = w * 0.52 - 60;
    return {
        x1: plateStartX,
        x2: plateStartX + plateWidth,
        y1: topPlateY - 20,
        y2: topPlateY + 5
    };
}

function getTopPlateBounds2(w, h) {
    const centerY = h / 2 - 30;
    const gap2 = 25 + (d2 - 3) * 10;
    const topPlateY = centerY - gap2 / 2;
    const plateWidth = 120;
    const plateStartX = w * 0.78 - 60;
    return {
        x1: plateStartX,
        x2: plateStartX + plateWidth,
        y1: topPlateY - 20,
        y2: topPlateY + 5
    };
}

function getRightEdgeBounds1(w, h) {
    const centerY = h / 2 - 30;
    const gap = 25;
    const topPlateY = centerY - gap / 2;
    const bottomPlateY = centerY + gap / 2;
    const plateWidth = 80 + (A1 - 100) * 0.3;
    const plateStartX = w * 0.52 - plateWidth / 2;
    const plateEndX = plateStartX + plateWidth;
    return {
        x1: plateEndX - 15,
        x2: plateEndX + 15,
        y1: topPlateY - 10,
        y2: bottomPlateY + 10
    };
}

function getRightEdgeBounds2(w, h) {
    const centerY = h / 2 - 30;
    const gap = 25;
    const topPlateY = centerY - gap / 2;
    const bottomPlateY = centerY + gap / 2;
    const plateWidth = 80 + (A2 - 100) * 0.3;
    const plateStartX = w * 0.78 - plateWidth / 2;
    const plateEndX = plateStartX + plateWidth;
    return {
        x1: plateEndX - 15,
        x2: plateEndX + 15,
        y1: topPlateY - 10,
        y2: bottomPlateY + 10
    };
}

// --- NEW EXPERIMENT DRAWING FUNCTIONS ---

// --- TOOLTIP, PATHS AND CANV-SLIDER HELPERS ---
function drawCanvasSlider(ctx, label, x, y, val, valMin, valMax, width = 100) {
    ctx.save();
    // Track
    ctx.strokeStyle = 'rgba(0,210,255,0.15)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - width/2, y);
    ctx.lineTo(x + width/2, y);
    ctx.stroke();

    // Active Track
    const ratio = (val - valMin) / (valMax - valMin);
    const knobX = x - width/2 + ratio * width;
    ctx.strokeStyle = '#00d2ff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - width/2, y);
    ctx.lineTo(knobX, y);
    ctx.stroke();

    // Knob
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#00d2ff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(knobX, y, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Text Label
    ctx.fillStyle = '#c5beae';
    ctx.font = 'bold 9.5px Tajawal, Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label + ": " + val.toFixed(1), x, y - 9);
    ctx.restore();
}

function getPointOnPath(points, t) {
    if (points.length === 0) return { x: 0, y: 0 };
    if (points.length === 1) return { x: points[0][0], y: points[0][1] };
    
    t = Math.max(0, Math.min(1, t));
    const numSegments = points.length - 1;
    const scaledT = t * numSegments;
    const segmentIdx = Math.floor(scaledT);
    const localT = scaledT - segmentIdx;
    
    if (segmentIdx >= numSegments) {
        return { x: points[points.length - 1][0], y: points[points.length - 1][1] };
    }
    
    const p1 = points[segmentIdx];
    const p2 = points[segmentIdx + 1];
    
    return {
        x: p1[0] + (p2[0] - p1[0]) * localT,
        y: p1[1] + (p2[1] - p1[1]) * localT
    };
}

function drawTooltip(ctx, mouseX, mouseY, title, lines) {
    ctx.save();
    ctx.font = 'bold 11px Tajawal, Outfit, sans-serif';
    
    let maxWidth = ctx.measureText(title).width;
    lines.forEach(line => {
        const w = ctx.measureText(line).width;
        if (w > maxWidth) maxWidth = w;
    });

    const padding = 10;
    const boxW = maxWidth + padding * 2;
    const boxH = 20 + lines.length * 15 + padding * 2;
    
    const x = mouseX + 15;
    const y = mouseY + 15;
    
    ctx.fillStyle = 'rgba(20, 18, 15, 0.95)';
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.7)';
    ctx.lineWidth = 1.2;
    ctx.shadowBlur = 10;
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.beginPath();
    ctx.roundRect(x, y, boxW, boxH, 8);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#ffd740';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(title, x + padding, y + padding);

    ctx.fillStyle = '#ffffff';
    ctx.font = '500 10.5px Tajawal, Outfit, sans-serif';
    lines.forEach((line, idx) => {
        ctx.fillText(line, x + padding, y + padding + 18 + idx * 15);
    });
    ctx.restore();
}

function drawSeriesMode(ctx, w, h, timestamp, physics) {
    // 1. Background
    const bgGrad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h));
    bgGrad.addColorStop(0, '#141f32');
    bgGrad.addColorStop(1, '#05080f');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Fine grid
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.035)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < w; gx += 32) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
    }
    for (let gy = 0; gy < h; gy += 32) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
    }
    ctx.restore();

    const centerY = h / 2 - 30;
    const plateThk = 12;
    
    // Series layout: aligned bottom plates, top plates move vertically
    const bottomPlateY = centerY + 30;

    // --- 2. EQUIVALENT CAPACITOR (C_eq) ON THE LEFT ---
    const gap_eq = 25 + (d1 + d2 - 3) * 10;
    const topPlateY_eq = bottomPlateY - gap_eq;
    const plateWidth_eq = 120;
    const plateStartX_eq = (w * 0.22) - (plateWidth_eq / 2);

    drawPlateHelper(ctx, plateStartX_eq, topPlateY_eq, plateWidth_eq, plateThk, true, isBatteryConnected);
    drawPlateHelper(ctx, plateStartX_eq, bottomPlateY, plateWidth_eq, plateThk, false, isBatteryConnected);

    const qCount_eq = Math.max(2, Math.round(physics.Q_eq * 0.08));
    // Physical polarity of Ceq: top plate negative (-), bottom plate positive (+)
    drawPlateCharges(ctx, plateStartX_eq, topPlateY_eq - plateThk, plateWidth_eq, plateThk, false, qCount_eq);
    drawPlateCharges(ctx, plateStartX_eq, bottomPlateY + plateThk, plateWidth_eq, plateThk, true, qCount_eq);

    const lineCount_eq = Math.max(2, Math.round(physics.V_eq / (d1 + d2) * 16));
    const stepXField_eq = plateWidth_eq / (lineCount_eq + 1);
    for (let i = 1; i <= lineCount_eq; i++) {
        const lx = plateStartX_eq + i * stepXField_eq;
        // Field lines flow UP from bottom positive to top negative
        drawFieldLine(lx, topPlateY_eq, bottomPlateY, '#ffd740', 'rgba(212, 175, 55, 0.3)', timestamp, i, 'up');
    }

    drawCapacitorInfoCard(ctx, w * 0.22, topPlateY_eq - 54, currentLang === 'ar' ? 'السعة المكافئة Ceq' : 'Equivalent Ceq', physics.C_eq, physics.V_eq, physics.Q_eq, currentLang);

    // --- 3. INDIVIDUAL CAPACITORS C1 & C2 ON THE RIGHT (SIDE BY SIDE) ---
    const gap1 = 25 + (d1 - 3) * 10;
    const topPlateY_1 = bottomPlateY - gap1;
    const pw = 120;
    const x1 = w * 0.52 - 60;

    // soft background shade for C1 (light orange/gold tint)
    ctx.save();
    ctx.fillStyle = 'rgba(212, 175, 55, 0.03)';
    ctx.beginPath();
    ctx.roundRect(x1 - 10, topPlateY_1 - 15, pw + 20, gap1 + 30, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
    ctx.stroke();
    ctx.restore();

    // Draw C1 Plates & Charges (C1 is: top -, bottom +)
    drawPlateHelper(ctx, x1, topPlateY_1, pw, plateThk, true, isBatteryConnected);
    drawPlateHelper(ctx, x1, bottomPlateY, pw, plateThk, false, isBatteryConnected);
    drawPlateCharges(ctx, x1, topPlateY_1 - plateThk, pw, plateThk, false, qCount_eq);
    drawPlateCharges(ctx, x1, bottomPlateY + plateThk, pw, plateThk, true, qCount_eq);

    // dashed field lines inside C1 (flow UP)
    const lineCount_1 = Math.max(2, Math.round(physics.V1 / d1 * 8));
    const stepXField_1 = pw / (lineCount_1 + 1);
    for (let i = 1; i <= lineCount_1; i++) {
        const lx = x1 + i * stepXField_1;
        drawFieldLine(lx, topPlateY_1, bottomPlateY, '#ff5252', 'rgba(255, 82, 82, 0.3)', timestamp, i, 'up');
    }

    drawCapacitorInfoCard(ctx, w * 0.52, topPlateY_1 - 54, currentLang === 'ar' ? 'المتسعة C1' : 'Capacitor C1', physics.C1, physics.V1, physics.Q_eq, currentLang);

    // Draw dielectric slab for C1
    if (k1 > 1.05) {
        drawDielectricSlabHelper(ctx, x1 + 2, topPlateY_1 + 2, pw - 4, gap1 - 4, k1);
    }

    const gap2 = 25 + (d2 - 3) * 10;
    const topPlateY_2 = bottomPlateY - gap2;
    const x2 = w * 0.78 - 60;

    // soft background shade for C2 (light blue tint)
    ctx.save();
    ctx.fillStyle = 'rgba(68, 138, 255, 0.03)';
    ctx.beginPath();
    ctx.roundRect(x2 - 10, topPlateY_2 - 15, pw + 20, gap2 + 30, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
    ctx.stroke();
    ctx.restore();

    // Draw C2 Plates & Charges (C2 is: top +, bottom -)
    drawPlateHelper(ctx, x2, topPlateY_2, pw, plateThk, true, isBatteryConnected);
    drawPlateHelper(ctx, x2, bottomPlateY, pw, plateThk, false, isBatteryConnected);
    
    // Top plate positive (+), bottom plate negative (-)
    drawPlateCharges(ctx, x2, topPlateY_2, pw, plateThk, true, qCount_eq);
    drawPlateCharges(ctx, x2, bottomPlateY, pw, plateThk, false, qCount_eq);

    // dashed field lines inside C2 (flow DOWN, from top positive to bottom negative)
    const lineCount_2 = Math.max(2, Math.round(physics.V2 / d2 * 8));
    const stepXField_2 = pw / (lineCount_2 + 1);
    for (let i = 1; i <= lineCount_2; i++) {
        const lx = x2 + i * stepXField_2;
        drawFieldLine(lx, topPlateY_2, bottomPlateY, '#ff5252', 'rgba(255, 82, 82, 0.3)', timestamp, i + 10, 'down');
    }

    drawCapacitorInfoCard(ctx, w * 0.78, topPlateY_2 - 54, currentLang === 'ar' ? 'المتسعة C2' : 'Capacitor C2', physics.C2, physics.V2, physics.Q_eq, currentLang);

    // Draw dielectric slab for C2
    if (k2 > 1.05) {
        drawDielectricSlabHelper(ctx, x2 + 2, topPlateY_2 + 2, pw - 4, gap2 - 4, k2);
    }

    // Interactive indicators for separations
    const isTopPlate1Active = hoveredElement === 'topPlate1' || activeDrag === 'topPlate1';
    if (isTopPlate1Active) {
        ctx.save();
        ctx.fillStyle = '#d4af37';
        ctx.shadowColor = 'rgba(212, 175, 55, 0.8)';
        ctx.shadowBlur = 8;
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('↕', w * 0.52, topPlateY_1 - plateThk - 8);
        ctx.restore();
    }
    const isTopPlate2Active = hoveredElement === 'topPlate2' || activeDrag === 'topPlate2';
    if (isTopPlate2Active) {
        ctx.save();
        ctx.fillStyle = '#d4af37';
        ctx.shadowColor = 'rgba(212, 175, 55, 0.8)';
        ctx.shadowBlur = 8;
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('↕', w * 0.78, topPlateY_2 - plateThk - 8);
        ctx.restore();
    }

    // --- On-Canvas Sliders ---
    drawCanvasSlider(ctx, currentLang === 'ar' ? 'ثابت عزل k1' : 'Dielectric k1', w * 0.52, centerY + 110, k1, 1.0, 10.0);
    drawCanvasSlider(ctx, currentLang === 'ar' ? 'ثابت عزل k2' : 'Dielectric k2', w * 0.78, centerY + 110, k2, 1.0, 10.0);

    // --- 4. WIRES AND CONNECTIONS ---
    const batW = 80, batH = 34;
    const batX = w * 0.65 - batW / 2;
    const batY = h - batH - 30;
    const wireRightX = w * 0.88;
    const wireLeftX = w * 0.42;

    // Define circuit wire paths
    // Positive path connects positive battery terminal to top plate of C2 (right)
    const pathPositive = [
        [batX + batW, batY + batH/2],
        [wireRightX, batY + batH/2],
        [wireRightX, topPlateY_2 - plateThk / 2],
        [x2 + pw, topPlateY_2 - plateThk / 2]
    ];

    // Bridge connects bottom plates of C1 and C2 in a straight horizontal line!
    const pathBridge = [
        [x1 + pw, bottomPlateY + plateThk / 2],
        [x2, bottomPlateY + plateThk / 2]
    ];

    // Negative path connects battery negative to top plate of C1 (left) via switch
    const switchGapY = centerY + 45;
    const pathNegativePart1 = [
        [x1, topPlateY_1 - plateThk / 2],
        [wireLeftX, topPlateY_1 - plateThk / 2],
        [wireLeftX, switchGapY + 18]
    ];
    const pathNegativePart2 = [
        [wireLeftX, switchGapY],
        [wireLeftX, batY + batH/2],
        [batX, batY + batH/2]
    ];

    // --- 4.5 DRAW THE THICK TRANSPARENT GRAY PATH BACKING LINE ---
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    // Top negative path segment to C1
    ctx.beginPath();
    ctx.moveTo(x1, topPlateY_1 - plateThk/2);
    ctx.lineTo(wireLeftX, topPlateY_1 - plateThk/2);
    ctx.lineTo(wireLeftX, batY + batH/2);
    ctx.lineTo(batX, batY + batH/2);
    ctx.stroke();

    // Straight bridge segment
    ctx.beginPath();
    ctx.moveTo(x1 + pw, bottomPlateY + plateThk/2);
    ctx.lineTo(x2, bottomPlateY + plateThk/2);
    ctx.stroke();

    // Positive path segment to C2
    ctx.beginPath();
    ctx.moveTo(batX + batW, batY + batH/2);
    ctx.lineTo(wireRightX, batY + batH/2);
    ctx.lineTo(wireRightX, topPlateY_2 - plateThk/2);
    ctx.lineTo(x2 + pw, topPlateY_2 - plateThk/2);
    ctx.stroke();
    ctx.restore();

    function drawWireSegment(pts, connected) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        // 1. Draw outer black insulation
        ctx.beginPath();
        pts.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]));
        ctx.lineWidth = 6.5;
        ctx.strokeStyle = '#0c111d';
        ctx.stroke();

        // 2. Glow back-shadow
        if (connected && isBatteryConnected && initialVoltage > 0.1) {
            ctx.beginPath();
            pts.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]));
            ctx.lineWidth = 6.5;
            ctx.strokeStyle = 'rgba(234, 88, 12, 0.15)';
            ctx.stroke();
        }

        // 3. Draw inner copper core
        ctx.beginPath();
        pts.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]));
        ctx.lineWidth = 2.8;
        ctx.strokeStyle = connected ? '#ea580c' : '#475569';
        ctx.stroke();
        ctx.restore();
    }

    drawWireSegment(pathPositive, isBatteryConnected);
    drawWireSegment(pathBridge, isBatteryConnected);
    drawWireSegment(pathNegativePart1, isBatteryConnected);
    
    if (isBatteryConnected) {
        drawWireSegment([[wireLeftX, switchGapY + 18], [wireLeftX, switchGapY]], true);
        drawWireSegment(pathNegativePart2, true);
        drawSwitchComponent(wireLeftX, switchGapY, false, 18);
    } else {
        drawWireSegment(pathNegativePart2, false);
        drawSwitchComponent(wireLeftX, switchGapY, true, 18);
    }

    // Switch hover glow
    if (hoveredElement === 'switch') {
        ctx.save();
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(wireLeftX, switchGapY + 9, 15, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    // --- AVOMETER (MEASURING EQ VOLTAGE) ---
    const avoW = 85, avoH = 120;
    const avoX = w * 0.22 - avoW / 2;
    const avoY = h - avoH - 12;
    
    const blackStartX = avoX + avoW / 2 - 22;
    const blackStartY = avoY + avoH - 18;
    const blackEndX = plateStartX_eq + 30;
    const blackEndY = bottomPlateY;
    
    const redStartX = avoX + avoW / 2;
    const redStartY = avoY + avoH - 18;
    const redEndX = plateStartX_eq + plateWidth_eq - 30;
    const redEndY = topPlateY_eq - plateThk;
    
    drawAvometerWires(ctx, redStartX, redStartY, redEndX, redEndY, blackStartX, blackStartY, blackEndX, blackEndY);
    drawAvometer(ctx, avoX, avoY, avoW, avoH, physics.V_eq);

    // Animated current flow particles
    if (isBatteryConnected && initialVoltage > 0.1) {
        if (!window.wireParticles || window.wireParticles.length < 30) {
            window.wireParticles = [];
            for (let i = 0; i < 30; i++) {
                window.wireParticles.push({
                    t: Math.random(),
                    speed: Math.random() * 0.0012 + 0.0008
                });
            }
        }

        // Loop animation path
        const completePath = [
            [batX + batW, batY + batH/2],
            [wireRightX, batY + batH/2],
            [wireRightX, topPlateY_2 - plateThk / 2],
            [x2 + pw, topPlateY_2 - plateThk / 2],
            [x2 + pw/2, topPlateY_2],
            [x2 + pw/2, bottomPlateY + plateThk/2],
            [x2, bottomPlateY + plateThk/2],
            [x1 + pw, bottomPlateY + plateThk/2],
            [x1 + pw/2, bottomPlateY + plateThk/2],
            [x1 + pw/2, topPlateY_1],
            [x1, topPlateY_1 - plateThk/2],
            [wireLeftX, topPlateY_1 - plateThk/2],
            [wireLeftX, switchGapY + 18],
            [wireLeftX, switchGapY],
            [wireLeftX, batY + batH/2],
            [batX, batY + batH/2]
        ];

        window.wireParticles.forEach(p => {
            p.t += p.speed * (initialVoltage / 10);
            if (p.t > 1.0) p.t = 0;

            const pt = getPointOnPath(completePath, p.t);
            ctx.save();
            ctx.fillStyle = '#ffd740';
            ctx.shadowColor = '#d4af37';
            ctx.shadowBlur = 6;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    }

    // Draw Battery box
    drawBattery(batX, batY, batW, batH, initialVoltage);

    // Voltage Slider on canvas
    const vSliderX = batX + batW + 25;
    const vSliderY = batY - 10;
    const vSliderH = batH + 20;
    ctx.save();
    ctx.font = 'bold 10px Tajawal, Outfit, sans-serif';
    ctx.fillStyle = '#c7bca1';
    ctx.textAlign = 'center';
    ctx.fillText(initialVoltage.toFixed(1) + ' V', vSliderX, vSliderY - 8);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.beginPath(); ctx.roundRect(vSliderX - 3, vSliderY, 6, vSliderH, 3); ctx.fill();
    const vPct = (initialVoltage - 2.0) / (15.0 - 2.0);
    const knobY = vSliderY + vSliderH - vPct * vSliderH;
    ctx.fillStyle = '#d4af37';
    ctx.beginPath(); ctx.roundRect(vSliderX - 3, knobY, 6, vSliderY + vSliderH - knobY, 3); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 2;
    ctx.shadowBlur = 6; ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.arc(vSliderX, knobY, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
}

function drawParallelMode(ctx, w, h, timestamp, physics) {
    // 1. Background
    const bgGrad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h));
    bgGrad.addColorStop(0, '#141f32');
    bgGrad.addColorStop(1, '#05080f');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Fine grid
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.035)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < w; gx += 32) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
    }
    for (let gy = 0; gy < h; gy += 32) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
    }
    ctx.restore();

    const centerY = h / 2 - 30;
    const plateThk = 12;
    const gap = 25;

    // --- 2. EQUIVALENT CAPACITOR (C_eq) ON THE LEFT ---
    const topPlateY_eq = centerY - gap / 2;
    const bottomPlateY_eq = centerY + gap / 2;
    const plateWidth_eq = Math.min(200, 80 + (A1 + A2 - 200) * 0.35);
    const plateStartX_eq = (w * 0.22) - (plateWidth_eq / 2);

    drawPlateHelper(ctx, plateStartX_eq, topPlateY_eq, plateWidth_eq, plateThk, true, isBatteryConnected);
    drawPlateHelper(ctx, plateStartX_eq, bottomPlateY_eq, plateWidth_eq, plateThk, false, isBatteryConnected);

    const qCount_eq = Math.max(2, Math.round(physics.Q_eq * 0.08));
    drawPlateCharges(ctx, plateStartX_eq, topPlateY_eq, plateWidth_eq, plateThk, true, qCount_eq);
    drawPlateCharges(ctx, plateStartX_eq, bottomPlateY_eq, plateWidth_eq, plateThk, false, qCount_eq);

    const lineCount_eq = Math.max(2, Math.round(physics.V_eq * 2.2));
    const stepXField_eq = plateWidth_eq / (lineCount_eq + 1);
    for (let i = 1; i <= lineCount_eq; i++) {
        const lx = plateStartX_eq + i * stepXField_eq;
        drawFieldLine(lx, topPlateY_eq, bottomPlateY_eq, '#ffd740', 'rgba(212, 175, 55, 0.3)', timestamp, i, 'down');
    }

    drawCapacitorInfoCard(ctx, w * 0.22, topPlateY_eq - 54, currentLang === 'ar' ? 'السعة المكافئة Ceq' : 'Equivalent Ceq', physics.C_eq, physics.V_eq, physics.Q_eq, currentLang);

    // --- 3. INDIVIDUAL CAPACITORS C1 & C2 ON THE RIGHT (SIDE BY SIDE) ---
    const topPlateY = centerY - gap / 2;
    const bottomPlateY = centerY + gap / 2;
    
    // C1 (left)
    const pw1 = 80 + (A1 - 100) * 0.3;
    const x1 = w * 0.52 - pw1 / 2;
    
    // C1 Soft glassmorphic background shade (golden/light orange)
    ctx.save();
    ctx.fillStyle = 'rgba(212, 175, 55, 0.035)';
    ctx.beginPath();
    ctx.roundRect(x1 - 15, topPlateY - 25, pw1 + 30, gap + 50, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.12)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    drawPlateHelper(ctx, x1, topPlateY, pw1, plateThk, true, isBatteryConnected);
    drawPlateHelper(ctx, x1, bottomPlateY, pw1, plateThk, false, isBatteryConnected);
    drawCapacitorInfoCard(ctx, w * 0.52, topPlateY - 54, currentLang === 'ar' ? 'المتسعة C1' : 'Capacitor C1', physics.C1, physics.V_eq, physics.Q1, currentLang);
    
    const qCount_1 = Math.max(2, Math.round(physics.Q1 * 0.08));
    drawPlateCharges(ctx, x1, topPlateY, pw1, plateThk, true, qCount_1);
    drawPlateCharges(ctx, x1, bottomPlateY, pw1, plateThk, false, qCount_1);

    // dashed field lines C1 (flow down)
    const stepXField_1 = pw1 / (lineCount_eq + 1);
    for (let i = 1; i <= lineCount_eq; i++) {
        const lx = x1 + i * stepXField_1;
        drawFieldLine(lx, topPlateY, bottomPlateY, '#ff5252', 'rgba(255, 82, 82, 0.3)', timestamp, i, 'down');
    }

    // C1 dielectric slab
    if (k1 > 1.05) {
        drawDielectricSlabHelper(ctx, x1 + 2, topPlateY + 2, pw1 - 4, gap - 4, k1);
    }

    // C2 (right)
    const pw2 = 80 + (A2 - 100) * 0.3;
    const x2 = w * 0.78 - pw2 / 2;

    // C2 Soft glassmorphic background shade (blueish)
    ctx.save();
    ctx.fillStyle = 'rgba(68, 138, 255, 0.035)';
    ctx.beginPath();
    ctx.roundRect(x2 - 15, topPlateY - 25, pw2 + 30, gap + 50, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(68, 138, 255, 0.12)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    drawPlateHelper(ctx, x2, topPlateY, pw2, plateThk, true, isBatteryConnected);
    drawPlateHelper(ctx, x2, bottomPlateY, pw2, plateThk, false, isBatteryConnected);
    drawCapacitorInfoCard(ctx, w * 0.78, topPlateY - 54, currentLang === 'ar' ? 'المتسعة C2' : 'Capacitor C2', physics.C2, physics.V_eq, physics.Q2, currentLang);
    
    const qCount_2 = Math.max(2, Math.round(physics.Q2 * 0.08));
    drawPlateCharges(ctx, x2, topPlateY, pw2, plateThk, true, qCount_2);
    drawPlateCharges(ctx, x2, bottomPlateY, pw2, plateThk, false, qCount_2);

    // dashed field lines C2 (flow down)
    const stepXField_2 = pw2 / (lineCount_eq + 1);
    for (let i = 1; i <= lineCount_eq; i++) {
        const lx = x2 + i * stepXField_2;
        drawFieldLine(lx, topPlateY, bottomPlateY, '#ff5252', 'rgba(255, 82, 82, 0.3)', timestamp, i + 10, 'down');
    }

    // C2 dielectric slab
    if (k2 > 1.05) {
        drawDielectricSlabHelper(ctx, x2 + 2, topPlateY + 2, pw2 - 4, gap - 4, k2);
    }

    // Area drag hover effects
    const isRightEdge1Active = hoveredElement === 'rightEdge1' || activeDrag === 'rightEdge1';
    if (isRightEdge1Active) {
        ctx.save();
        ctx.fillStyle = '#d4af37';
        ctx.shadowColor = 'rgba(212, 175, 55, 0.8)';
        ctx.shadowBlur = 8;
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('↔', x1 + pw1 + 10, centerY);
        ctx.restore();
    }
    const isRightEdge2Active = hoveredElement === 'rightEdge2' || activeDrag === 'rightEdge2';
    if (isRightEdge2Active) {
        ctx.save();
        ctx.fillStyle = '#d4af37';
        ctx.shadowColor = 'rgba(212, 175, 55, 0.8)';
        ctx.shadowBlur = 8;
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('↔', x2 + pw2 + 10, centerY);
        ctx.restore();
    }

    // --- On-Canvas Sliders ---
    drawCanvasSlider(ctx, currentLang === 'ar' ? 'ثابت عزل k1' : 'Dielectric k1', w * 0.52, centerY + 110, k1, 1.0, 10.0);
    drawCanvasSlider(ctx, currentLang === 'ar' ? 'ثابت عزل k2' : 'Dielectric k2', w * 0.78, centerY + 110, k2, 1.0, 10.0);

    // --- 4. WIRES AND CONNECTIONS ---
    const batW = 80, batH = 34;
    const batX = w * 0.65 - batW / 2;
    const batY = h - batH - 30;
    const wireRightX = w * 0.88;
    const wireLeftX = w * 0.42;

    // Parallel rails: straight horizontal wires connecting the top plates together, and bottom plates together
    const pathTopRail = [
        [x1, topPlateY - plateThk / 2],
        [x2 + pw2, topPlateY - plateThk / 2]
    ];

    const pathBottomRail = [
        [x1, bottomPlateY + plateThk / 2],
        [x2 + pw2, bottomPlateY + plateThk / 2]
    ];

    // Connect rails to battery
    const pathPositive = [
        [batX + batW, batY + batH/2],
        [wireRightX, batY + batH/2],
        [wireRightX, topPlateY - plateThk/2],
        [x2 + pw2 / 2, topPlateY - plateThk/2]
    ];

    const switchGapY = centerY + 45;
    const pathNegativePart1 = [
        [x1 + pw1 / 2, bottomPlateY + plateThk / 2],
        [wireLeftX, bottomPlateY + plateThk / 2],
        [wireLeftX, switchGapY + 18]
    ];
    const pathNegativePart2 = [
        [wireLeftX, switchGapY],
        [wireLeftX, batY + batH/2],
        [batX, batY + batH/2]
    ];

    // --- 4.5 DRAW THE THICK TRANSPARENT GRAY PATH BACKING LINE ---
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    // Top rail
    ctx.beginPath();
    ctx.moveTo(x1, topPlateY - plateThk/2);
    ctx.lineTo(x2 + pw2, topPlateY - plateThk/2);
    ctx.stroke();

    // Bottom rail
    ctx.beginPath();
    ctx.moveTo(x1, bottomPlateY + plateThk/2);
    ctx.lineTo(x2 + pw2, bottomPlateY + plateThk/2);
    ctx.stroke();

    // Positive battery hookup
    ctx.beginPath();
    ctx.moveTo(batX + batW, batY + batH/2);
    ctx.lineTo(wireRightX, batY + batH/2);
    ctx.lineTo(wireRightX, topPlateY - plateThk/2);
    ctx.stroke();

    // Negative battery hookup
    ctx.beginPath();
    ctx.moveTo(x1 + pw1/2, bottomPlateY + plateThk/2);
    ctx.lineTo(wireLeftX, bottomPlateY + plateThk/2);
    ctx.lineTo(wireLeftX, batY + batH/2);
    ctx.lineTo(batX, batY + batH/2);
    ctx.stroke();
    ctx.restore();

    function drawWireSegment(pts, connected) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        // 1. Draw outer black insulation
        ctx.beginPath();
        pts.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]));
        ctx.lineWidth = 6.5;
        ctx.strokeStyle = '#0c111d';
        ctx.stroke();

        // 2. Glow back-shadow
        if (connected && isBatteryConnected && initialVoltage > 0.1) {
            ctx.beginPath();
            pts.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]));
            ctx.lineWidth = 6.5;
            ctx.strokeStyle = 'rgba(234, 88, 12, 0.15)';
            ctx.stroke();
        }

        // 3. Draw inner copper core
        ctx.beginPath();
        pts.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]));
        ctx.lineWidth = 2.8;
        ctx.strokeStyle = connected ? '#ea580c' : '#475569';
        ctx.stroke();
        ctx.restore();
    }

    drawWireSegment(pathTopRail, isBatteryConnected);
    drawWireSegment(pathBottomRail, isBatteryConnected);
    drawWireSegment(pathPositive, isBatteryConnected);
    drawWireSegment(pathNegativePart1, isBatteryConnected);
    
    if (isBatteryConnected) {
        drawWireSegment([[wireLeftX, switchGapY + 18], [wireLeftX, switchGapY]], true);
        drawWireSegment(pathNegativePart2, true);
        drawSwitchComponent(wireLeftX, switchGapY, false, 18);
    } else {
        drawWireSegment(pathNegativePart2, false);
        drawSwitchComponent(wireLeftX, switchGapY, true, 18);
    }

    if (hoveredElement === 'switch') {
        ctx.save();
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(wireLeftX, switchGapY + 9, 15, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    // Branching Charge Flow Particles Animation
    if (isBatteryConnected && initialVoltage > 0.1) {
        if (!window.wireParticlesParallel || window.wireParticlesParallel.length < 40) {
            window.wireParticlesParallel = [];
            for (let i = 0; i < 40; i++) {
                window.wireParticlesParallel.push({
                    t: Math.random(),
                    speed: Math.random() * 0.0012 + 0.0008,
                    branchIndex: i % 2 // 0 for C1, 1 for C2
                });
            }
        }

        window.wireParticlesParallel.forEach(p => {
            p.t += p.speed * (initialVoltage / 10);
            if (p.t > 1.0) p.t = 0;

            // construct dynamic path based on branch
            let path = [];
            if (p.branchIndex === 0) {
                // Flow to C1
                path = [
                    [batX + batW, batY + batH/2],
                    [wireRightX, batY + batH/2],
                    [wireRightX, topPlateY - plateThk/2],
                    [x2 + pw2 / 2, topPlateY - plateThk/2],
                    [x1 + pw1 / 2, topPlateY - plateThk/2],
                    [x1 + pw1 / 2, topPlateY],
                    [x1 + pw1 / 2, bottomPlateY],
                    [x1 + pw1 / 2, bottomPlateY + plateThk / 2],
                    [wireLeftX, bottomPlateY + plateThk / 2],
                    [wireLeftX, switchGapY + 18],
                    [wireLeftX, switchGapY],
                    [wireLeftX, batY + batH/2],
                    [batX, batY + batH/2]
                ];
            } else {
                // Flow to C2
                path = [
                    [batX + batW, batY + batH/2],
                    [wireRightX, batY + batH/2],
                    [wireRightX, topPlateY - plateThk/2],
                    [x2 + pw2 / 2, topPlateY - plateThk/2],
                    [x2 + pw2 / 2, topPlateY],
                    [x2 + pw2 / 2, bottomPlateY],
                    [x2 + pw2 / 2, bottomPlateY + plateThk / 2],
                    [x1 + pw1 / 2, bottomPlateY + plateThk / 2],
                    [wireLeftX, bottomPlateY + plateThk / 2],
                    [wireLeftX, switchGapY + 18],
                    [wireLeftX, switchGapY],
                    [wireLeftX, batY + batH/2],
                    [batX, batY + batH/2]
                ];
            }

            const pt = getPointOnPath(path, p.t);
            ctx.save();
            ctx.fillStyle = '#ffd740';
            ctx.shadowColor = '#d4af37';
            ctx.shadowBlur = 6;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    }

    // Draw Battery
    drawBattery(batX, batY, batW, batH, initialVoltage);

    // Battery voltage slider
    const vSliderX = batX + batW + 25;
    const vSliderY = batY - 10;
    const vSliderH = batH + 20;
    ctx.save();
    ctx.font = 'bold 10px Tajawal, Outfit, sans-serif';
    ctx.fillStyle = '#c7bca1';
    ctx.textAlign = 'center';
    ctx.fillText(initialVoltage.toFixed(1) + ' V', vSliderX, vSliderY - 8);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.beginPath(); ctx.roundRect(vSliderX - 3, vSliderY, 6, vSliderH, 3); ctx.fill();
    const vPct = (initialVoltage - 2.0) / (15.0 - 2.0);
    const knobY = vSliderY + vSliderH - vPct * vSliderH;
    ctx.fillStyle = '#d4af37';
    ctx.beginPath(); ctx.roundRect(vSliderX - 3, knobY, 6, vSliderY + vSliderH - knobY, 3); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 2;
    ctx.shadowBlur = 6; ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.arc(vSliderX, knobY, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // --- 6. AVOMETER (MEASURING EQ VOLTAGE) ---
    const avoW = 85, avoH = 120;
    const avoX = w * 0.22 - avoW / 2;
    const avoY = h - avoH - 12;
    
    const blackStartX = avoX + avoW / 2 - 22;
    const blackStartY = avoY + avoH - 18;
    const blackEndX = plateStartX_eq + 30;
    const blackEndY = bottomPlateY_eq;
    
    const redStartX = avoX + avoW / 2;
    const redStartY = avoY + avoH - 18;
    const redEndX = plateStartX_eq + plateWidth_eq - 30;
    const redEndY = topPlateY_eq - plateThk;
    
    drawAvometerWires(ctx, redStartX, redStartY, redEndX, redEndY, blackStartX, blackStartY, blackEndX, blackEndY);
    drawAvometer(ctx, avoX, avoY, avoW, avoH, physics.V_eq);

    // --- 7. STATIC FORMULA TEXTS ---
    ctx.save();
    ctx.font = 'bold 12.5px Tajawal, Outfit, sans-serif';
    ctx.fillStyle = '#ffd740';
    ctx.textAlign = 'center';
    const textV = currentLang === 'ar'
        ? `ربط توازي: V₁ = V₂ = V_total = ${physics.V_eq.toFixed(1)} V`
        : `Parallel Connection: V1 = V2 = V_total = ${physics.V_eq.toFixed(1)} V`;
    const textQ = `Q_total = Q₁ + Q₂ = ${physics.Q_eq.toFixed(1)} pC`;
    ctx.fillText(textV, w * 0.65, centerY - 65);
    ctx.font = 'bold 11.5px Tajawal, Outfit, sans-serif';
    ctx.fillStyle = '#c5beae';
    ctx.fillText(textQ, w * 0.65, centerY - 48);
    ctx.restore();

    // --- 8. HOVER TOOLTIP DRAW ---
    const mx = window.currentMouseX || 0;
    const my = window.currentMouseY || 0;

    if (mx >= x1 - 10 && mx <= x1 + pw1 + 10 && my >= topPlateY - 15 && my <= bottomPlateY + 15) {
        const lines = currentLang === 'ar' ?
            [`السعة: C1 = ${physics.C1.toFixed(2)} pF`, `فرق الجهد: V1 = ${physics.V_eq.toFixed(1)} V`, `الشحنة: Q1 = ${physics.Q1.toFixed(1)} pC`] :
            [`Capacitance: C1 = ${physics.C1.toFixed(2)} pF`, `Voltage: V1 = ${physics.V_eq.toFixed(1)} V`, `Charge: Q1 = ${physics.Q1.toFixed(1)} pC`];
        drawTooltip(ctx, mx, my, currentLang === 'ar' ? "المتسعة الأولى C1 (تحتوي العازل k1)" : "Capacitor C1 (with dielectric k1)", lines);
    } else if (mx >= x2 - 10 && mx <= x2 + pw2 + 10 && my >= topPlateY - 15 && my <= bottomPlateY + 15) {
        const lines = currentLang === 'ar' ?
            [`السعة: C2 = ${physics.C2.toFixed(2)} pF`, `فرق الجهد: V2 = ${physics.V_eq.toFixed(1)} V`, `الشحنة: Q2 = ${physics.Q2.toFixed(1)} pC`] :
            [`Capacitance: C2 = ${physics.C2.toFixed(2)} pF`, `Voltage: V2 = ${physics.V_eq.toFixed(1)} V`, `Charge: Q2 = ${physics.Q2.toFixed(1)} pC`];
        drawTooltip(ctx, mx, my, currentLang === 'ar' ? "المتسعة الثانية C2 (تحتوي العازل k2)" : "Capacitor C2 (with dielectric k2)", lines);
    }
}

// Start
resizeCanvas();
initMolecules();
initBackgroundParticles();
setLanguage('ar');
updateBatteryStatusDOM();
document.body.classList.add('mode-general');

// Elements for Iframe Modes
const simIframe = document.getElementById('simIframe');
const formulaBar = document.querySelector('.hud-formula-bar');

function switchSimulatorMode(modeName) {
    activeExperiment = modeName;
    
    // Update active class on buttons
    const btns = ['mode-dielectric', 'mode-series', 'mode-parallel', 'mode-faraday', 'mode-polar', 'mode-nonpolar', 'mode-charge-discharge'];
    btns.forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            if (id === 'mode-' + modeName) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        }
    });

    if (modeName === 'faraday') {
        if (simIframe) {
            simIframe.src = 'faraday.html';
            simIframe.style.display = 'block';
        }
        if (canvas) canvas.style.display = 'none';
        if (formulaBar) formulaBar.style.display = 'none';
    } else if (modeName === 'polar') {
        if (simIframe) {
            simIframe.src = 'polar.html';
            simIframe.style.display = 'block';
        }
        if (canvas) canvas.style.display = 'none';
        if (formulaBar) formulaBar.style.display = 'none';
    } else if (modeName === 'nonpolar') {
        if (simIframe) {
            simIframe.src = 'nonpolar.html';
            simIframe.style.display = 'block';
        }
        if (canvas) canvas.style.display = 'none';
        if (formulaBar) formulaBar.style.display = 'none';
    } else if (modeName === 'charge-discharge') {
        if (simIframe) {
            simIframe.src = 'charge_discharge.html';
            simIframe.style.display = 'block';
        }
        if (canvas) canvas.style.display = 'none';
        if (formulaBar) formulaBar.style.display = 'none';
    } else if (modeName === 'series') {
        if (simIframe) {
            simIframe.src = 'series.html';
            simIframe.style.display = 'block';
        }
        if (canvas) canvas.style.display = 'none';
        if (formulaBar) formulaBar.style.display = 'none';
    } else if (modeName === 'parallel') {
        if (simIframe) {
            simIframe.src = 'parallel.html';
            simIframe.style.display = 'block';
        }
        if (canvas) canvas.style.display = 'none';
        if (formulaBar) formulaBar.style.display = 'none';
    } else if (modeName === 'dielectric') {
        if (simIframe) {
            simIframe.src = 'dielectric.html';
            simIframe.style.display = 'block';
        }
        if (canvas) canvas.style.display = 'none';
        if (formulaBar) formulaBar.style.display = 'none';
    } else {
        // Fallback for canvas modes (if any)
        if (simIframe) {
            simIframe.src = '';
            simIframe.style.display = 'none';
        }
        if (canvas) canvas.style.display = 'block';
        if (formulaBar) formulaBar.style.display = 'flex';
    }
    
    updatePhysicsValues();
}

// URL Parameter Mode Activation
function checkUrlParameters() {
    const urlParams = new URLSearchParams(window.location.search);
    const mode = urlParams.get('mode');
    if (mode && ['dielectric', 'series', 'parallel', 'faraday', 'polar', 'nonpolar', 'charge-discharge'].includes(mode)) {
        switchSimulatorMode(mode);
    }
}

// Register Mode Selector Buttons
const experimentBtns = [
    document.getElementById('mode-dielectric'),
    document.getElementById('mode-series'),
    document.getElementById('mode-parallel'),
    document.getElementById('mode-faraday'),
    document.getElementById('mode-polar'),
    document.getElementById('mode-nonpolar'),
    document.getElementById('mode-charge-discharge')
];

experimentBtns.forEach(btn => {
    if (btn) {
        btn.addEventListener('click', () => {
            const mode = btn.id.replace('mode-', '');
            switchSimulatorMode(mode);
        });
    }
});

// Register Tab Button Listeners
const modeGeneralBtn = document.getElementById('mode-general-btn');
const modeMoleculeBtn = document.getElementById('mode-molecule-btn');

if (modeGeneralBtn && modeMoleculeBtn) {
    modeGeneralBtn.addEventListener('click', () => {
        simulationMode = 'general';
        modeGeneralBtn.classList.add('active');
        modeMoleculeBtn.classList.remove('active');
        document.body.classList.add('mode-general');
        document.body.classList.remove('mode-molecule');
        updatePhysicsValues();
    });

    modeMoleculeBtn.addEventListener('click', () => {
        simulationMode = 'molecule';
        modeMoleculeBtn.classList.add('active');
        modeGeneralBtn.classList.remove('active');
        document.body.classList.add('mode-molecule');
        document.body.classList.remove('mode-general');
        updatePhysicsValues();
    });
}

checkUrlParameters();

requestAnimationFrame(draw);

// Expose global canvas reset function for HTML reset button
window.resetCanvasSimulation = function() {
    isBatteryConnected = true;
    dielectricType = 'nonpolar';
    insertionPercent = 0;
    k = 2.3;
    plateSeparation = 5.0;
    plateArea = 200;
    initialVoltage = 10.0;
    fixedCharge = null;
    d1 = 5.0;
    d2 = 5.0;
    A1 = 200;
    A2 = 200;
    k1 = 1.0;
    k2 = 1.0;
    seriesFixedCharge = null;
    parallelFixedCharge = null;
    
    const modeGeneralBtn = document.getElementById('mode-general-btn');
    const modeMoleculeBtn = document.getElementById('mode-molecule-btn');
    if (modeGeneralBtn && modeMoleculeBtn) {
        simulationMode = 'general';
        modeGeneralBtn.classList.add('active');
        modeMoleculeBtn.classList.remove('active');
        document.body.classList.add('mode-general');
        document.body.classList.remove('mode-molecule');
    }
    
    initMolecules();
    updatePhysicsValues();
};

