// --- Quiz Data ---
const quizQuestions = {
    ar: [
        {
            question: "عند إدخال لوح عازل (ثابت عزله k) بين صفيحتي متسعة مشحونة ومفصولة عن المصدر، فإن فرق الجهد بين صفيحتيها:",
            options: [
                "يزداد بنسبة ثابت العزل (k)",
                "يقل بنسبة ثابت العزل (k)",
                "يبقى ثابتاً دون تغيير",
                "ينخفض إلى الصفر مباشرة"
            ],
            correctIndex: 1,
            explanation: "بما أن المتسعة مفصولة عن البطارية، فإن الشحنة تبقى ثابتة. وعند إدخال العازل تزداد سعة المتسعة (C_k = k * C)، وبالتالي يقل فرق الجهد طبقاً للعلاقة (V = Q/C) ليصبح (Vk = V/k)."
        },
        {
            question: "ما الذي يحدث لشحنة المتسعة (Q) عند إدخال مادة عازلة بين صفيحتيها بينما تظل متصلة بالبطارية؟",
            options: [
                "تقل الشحنة بنسبة k",
                "تبقى الشحنة ثابتة",
                "تزداد الشحنة بنسبة k",
                "تتفرغ الشحنة بالكامل"
            ],
            correctIndex: 2,
            explanation: "بما أن المتسعة متصلة بالبطارية، فإن فرق الجهد (V) يظل ثابتاً ومساوياً لجهد البطارية. وعند إدخال العازل تزداد السعة، مما يجبر البطارية على توريد شحنات إضافية لتصبح الشحنة الجديدة (Qk = k * Q)."
        },
        {
            question: "طبقاً للشكل (8-b) و (8-c)، الشحنات السطحية المستقطبة على وجهي العازل غير القطبي تكون:",
            options: [
                "موجبة على الوجه المقابل للصفيحة الموجبة، وسالبة على الوجه المقابل للصفيحة السالبة",
                "سالبة على كلا الوجهين بالتساوي",
                "موجبة على الوجه المقابل للصفيحة السالبة، وسالبة على الوجه المقابل للصفيحة الموجبة",
                "معدومة تماماً لأن العازل يبقى متعادلاً"
            ],
            correctIndex: 2,
            explanation: "يعمل المجال الكهربائي بين صفيحتي المتسعة على إزاحة مركزي الشحنتين الموجبة والسالبة في جزيء العازل إزاحة ضئيلة. ونتيجة لذلك، تظهر شحنة سطحية سالبة على وجه العازل المقابل للصفيحة الموجبة، وشحنة سطحية موجبة على وجه العازل المقابل للصفيحة السالبة."
        },
        {
            question: "سعة المتسعة (C) بوجود العازل الكهربائي:",
            options: [
                "تزداد دائماً بنسبة k سواء كانت المتسعة متصلة أو منفصلة عن البطارية",
                "تزداد فقط إذا كانت المتسعة مفصولة عن البطارية",
                "تقل دائماً بنسبة k لتقليل المجال الكهربائي",
                "تعتمد على نوع المادة فقط ولا تزيد إلا في العوازل القطبية"
            ],
            correctIndex: 0,
            explanation: "السعة هي صفة هندسية وفيزيائية للمتسعة تعبر عن قدرتها على خزن الشحنة. إدخال مادة عازلة يزيد من هذه القدرة دائماً بمقدار ثابت العزل (Ck = k * C)، بصرف النظر عن حالة توصيل المصدر."
        }
    ],
    en: [
        {
            question: "When a dielectric slab (constant k) is inserted between the plates of a charged capacitor disconnected from the battery, the potential difference (V):",
            options: [
                "Increases by a factor of k",
                "Decreases by a factor of k",
                "Remains constant without change",
                "Drops to zero instantly"
            ],
            correctIndex: 1,
            explanation: "Since the battery is disconnected, the charge Q is trapped and remains constant. Inserting a dielectric increases the capacitance (C_k = k * C), which causes the voltage to drop according to V = Q/C, yielding V_k = V / k."
        },
        {
            question: "What happens to the capacitor's charge (Q) when a dielectric is inserted while it remains connected to the battery?",
            options: [
                "Decreases by a factor of k",
                "Remains constant",
                "Increases by a factor of k",
                "Discharges completely"
            ],
            correctIndex: 2,
            explanation: "Because the capacitor is connected, the battery maintains a constant voltage V. Inserting the dielectric increases capacitance, which forces the battery to supply extra charges to the plates, increasing the charge to Q_k = k * Q."
        },
        {
            question: "According to Figure (8-b) and (8-c), the induced surface charges on the non-polar dielectric are:",
            options: [
                "Positive facing the positive plate, and negative facing the negative plate",
                "Negative on both faces equally",
                "Positive facing the negative plate, and negative facing the positive plate",
                "Zero, because the dielectric remains globally neutral"
            ],
            correctIndex: 2,
            explanation: "The capacitor's electric field shifts the positive and negative charge centers in the dielectric's molecules slightly. Thus, induced negative charges appear on the face near the positive plate, and positive charges on the face near the negative plate."
        },
        {
            question: "The capacitance (C) of a capacitor with a dielectric:",
            options: [
                "Always increases by a factor of k, whether connected or disconnected from the battery",
                "Increases only if the capacitor is disconnected from the battery",
                "Always decreases by k to reduce the electric field",
                "Depends on material type and increases only for polar dielectrics"
            ],
            correctIndex: 0,
            explanation: "Capacitance is a physical/geometric property representing the capacity to store charge. Inserting a dielectric always increases this capacity by the dielectric constant (C_k = k * C), independent of the battery status."
        }
    ]
};

// Quiz state variables
let currentQuestionIndex = 0;
let quizScore = 0;
let answered = false;

// HTML Elements
const quizIntro = document.getElementById('quiz-intro');
const quizActive = document.getElementById('quiz-active');
const quizResult = document.getElementById('quiz-result');
const startQuizBtn = document.getElementById('start-quiz-btn');
const nextBtn = document.getElementById('quiz-next-btn');
const restartBtn = document.getElementById('quiz-restart-btn');
const questionText = document.getElementById('quiz-question-text');
const optionsContainer = document.getElementById('quiz-options-container');
const progressFill = document.getElementById('quiz-progress');
const questionNumberBadge = document.getElementById('quiz-question-number');
const scoreDisplay = document.getElementById('quiz-score');
const feedbackBox = document.getElementById('quiz-feedback');
const feedbackText = document.getElementById('quiz-feedback-text');
const finalScoreText = document.getElementById('quiz-final-score');
const evaluationText = document.getElementById('quiz-evaluation');

// Init listeners
startQuizBtn.addEventListener('click', startQuiz);
nextBtn.addEventListener('click', showNextQuestion);
restartBtn.addEventListener('click', restartQuiz);

function startQuiz() {
    quizIntro.style.display = 'none';
    quizResult.style.display = 'none';
    quizActive.style.display = 'block';
    currentQuestionIndex = 0;
    quizScore = 0;
    scoreDisplay.textContent = '0';
    loadQuestion();
}

function loadQuestion() {
    answered = false;
    nextBtn.style.display = 'none';
    feedbackBox.style.display = 'none';
    
    const lang = document.documentElement.lang || 'ar';
    const qList = quizQuestions[lang];
    const q = qList[currentQuestionIndex];
    
    // Progress
    const progressPercent = ((currentQuestionIndex) / qList.length) * 100;
    progressFill.style.width = `${progressPercent}%`;
    
    // Text
    if (lang === 'ar') {
        questionNumberBadge.textContent = `السؤال ${currentQuestionIndex + 1} من ${qList.length}`;
    } else {
        questionNumberBadge.textContent = `Question ${currentQuestionIndex + 1} of ${qList.length}`;
    }
    questionText.textContent = q.question;
    
    // Options
    optionsContainer.innerHTML = '';
    q.options.forEach((opt, index) => {
        const card = document.createElement('div');
        card.className = 'option-card';
        card.innerHTML = `
            <div class="option-circle"></div>
            <div class="option-text">${opt}</div>
        `;
        card.addEventListener('click', () => handleOptionClick(index, card));
        optionsContainer.appendChild(card);
    });
}

function handleOptionClick(selectedIndex, selectedCard) {
    if (answered) return;
    answered = true;
    
    const lang = document.documentElement.lang || 'ar';
    const qList = quizQuestions[lang];
    const q = qList[currentQuestionIndex];
    
    const allOptions = optionsContainer.children;
    
    // Check answer
    if (selectedIndex === q.correctIndex) {
        // Correct
        selectedCard.classList.add('correct');
        selectedCard.querySelector('.option-circle').innerHTML = '<i class="fa-solid fa-check"></i>';
        quizScore++;
        scoreDisplay.textContent = quizScore;
        
        feedbackBox.className = 'quiz-feedback-box correct';
        feedbackBox.querySelector('.feedback-icon').className = 'feedback-icon fa-solid fa-circle-check';
        feedbackBox.style.display = 'flex';
        feedbackText.innerHTML = `<strong>${lang === 'ar' ? 'إجابة صحيحة! ' : 'Correct! '}</strong>${q.explanation}`;
    } else {
        // Incorrect
        selectedCard.classList.add('incorrect');
        selectedCard.querySelector('.option-circle').innerHTML = '<i class="fa-solid fa-xmark"></i>';
        
        // Highlight correct one
        const correctCard = allOptions[q.correctIndex];
        correctCard.classList.add('correct');
        correctCard.querySelector('.option-circle').innerHTML = '<i class="fa-solid fa-check"></i>';
        
        feedbackBox.className = 'quiz-feedback-box incorrect';
        feedbackBox.querySelector('.feedback-icon').className = 'feedback-icon fa-solid fa-circle-exclamation';
        feedbackBox.style.display = 'flex';
        feedbackText.innerHTML = `<strong>${lang === 'ar' ? 'إجابة خاطئة. ' : 'Incorrect. '}</strong>${q.explanation}`;
    }
    
    // Disable all options
    Array.from(allOptions).forEach(card => card.classList.add('disabled'));
    
    // Show next button
    nextBtn.style.display = 'inline-flex';
}

function showNextQuestion() {
    const lang = document.documentElement.lang || 'ar';
    const qList = quizQuestions[lang];
    
    currentQuestionIndex++;
    
    if (currentQuestionIndex < qList.length) {
        loadQuestion();
    } else {
        showResults();
    }
}

function showResults() {
    quizActive.style.display = 'none';
    quizResult.style.display = 'block';
    
    const lang = document.documentElement.lang || 'ar';
    const total = quizQuestions[lang].length;
    progressFill.style.width = '100%';
    
    finalScoreText.textContent = `${quizScore} / ${total}`;
    
    // Customize evaluation message
    let evaluationMsg = "";
    if (lang === 'ar') {
        if (quizScore === total) {
            evaluationMsg = "ممتاز! لقد استوعبت الدرس تماماً وحصلت على العلامة الكاملة. أنت جاهز للتفوق في الامتحان البكالوريا!";
        } else if (quizScore >= total / 2) {
            evaluationMsg = "عمل رائع! لديك فهم جيد جداً لأثر العازل الكهربائي على المتسعة. راجع الدرس مرة أخرى للحصول على الدرجة الكاملة.";
        } else {
            evaluationMsg = "بداية جيدة، لكنك بحاجة إلى مراجعة درس الاستقطاب الكهربائي وحالة البطارية الموصولة والمفصولة ثم إعادة الاختبار.";
        }
    } else {
        if (quizScore === total) {
            evaluationMsg = "Excellent! You have fully understood the dielectric concept and scored 100%. Ready to excel in your exams!";
        } else if (quizScore >= total / 2) {
            evaluationMsg = "Great job! You have a solid grasp of how dielectrics affect capacitors. Review the lesson again to get a perfect score.";
        } else {
            evaluationMsg = "Good try, but you should review dielectric polarization and connected vs disconnected battery states before retrying.";
        }
    }
    evaluationText.textContent = evaluationMsg;
}

function restartQuiz() {
    startQuiz();
}

// Support updating language dynamically
window.updateQuizLanguage = function(lang) {
    if (quizActive.style.display === 'block') {
        // Redraw current question in new language
        loadQuestion();
    } else if (quizResult.style.display === 'block') {
        // Redraw results
        showResults();
    }
};
