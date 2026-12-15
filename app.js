import examData from './data.js';

// Application State
const appState = {
    currentSection: 'dashboard',
    currentDomain: null,
    questionsAnswered: {},
    correctAnswers: 0,
    flashcardIndex: 0,
    quizActive: false,
    quizAnswers: {},
    notesSaved: localStorage.getItem('exam-notes') || ''
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    initializeNavigation();
    renderDashboard();
    renderResources();
    loadNotes();
    updateProgress();
});

// Navigation
function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.dataset.section;
            switchSection(section);
            updateActiveNavLink(section);
        });
    });
}

function switchSection(section) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(el => {
        el.classList.remove('active');
    });

    // Show selected section
    document.getElementById(section).classList.add('active');
    appState.currentSection = section;

    // Load content if needed
    if (section === 'study') {
        renderStudyMaterials();
    } else if (section === 'questions') {
        renderPracticeQuestions();
    } else if (section === 'flashcards') {
        renderFlashcards();
    }
}

function updateActiveNavLink(section) {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.section === section) {
            link.classList.add('active');
        }
    });
}

// Dashboard
function renderDashboard() {
    const domainCardsContainer = document.getElementById('domainCards');
    domainCardsContainer.innerHTML = '';

    examData.domains.forEach(domain => {
        const card = document.createElement('div');
        card.className = 'domain-card';
        card.innerHTML = `
            <h4>${domain.name}</h4>
            <div class="weight">${domain.weight}%</div>
            <div class="description">${domain.description}</div>
        `;
        card.addEventListener('click', () => {
            appState.currentDomain = domain.id;
            switchSection('study');
            selectDomain(domain.id);
        });
        domainCardsContainer.appendChild(card);
    });
}

function updateProgress() {
    const totalQuestions = examData.practiceQuestions.length;
    const answered = Object.keys(appState.questionsAnswered).length;
    const percentage = Math.round((answered / totalQuestions) * 100);

    document.getElementById('totalProgress').style.width = percentage + '%';
    document.getElementById('progressText').textContent = percentage + '% Complete';
    document.getElementById('questionsAnswered').textContent = answered;

    const accuracy = answered > 0 
        ? Math.round((appState.correctAnswers / answered) * 100) 
        : 0;
    document.getElementById('accuracy').textContent = accuracy + '%';
}

// Study Materials
function renderStudyMaterials() {
    // Render domain selector buttons
    const domainSelector = document.querySelector('.domain-selector');
    domainSelector.querySelectorAll('.domain-btn').forEach(btn => {
        btn.classList.remove('active');
        btn.addEventListener('click', () => {
            domainSelector.querySelectorAll('.domain-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectDomain(btn.dataset.domain);
        });
    });

    // Load first domain if none selected
    if (appState.currentDomain) {
        const btn = domainSelector.querySelector(`[data-domain="${appState.currentDomain}"]`);
        if (btn) btn.classList.add('active');
        selectDomain(appState.currentDomain);
    } else {
        domainSelector.querySelector('.domain-btn').click();
    }
}

function selectDomain(domainId) {
    const domain = examData.domains.find(d => d.id === domainId);
    if (!domain) return;

    appState.currentDomain = domainId;
    const topicsContainer = document.getElementById('topicsContainer');
    topicsContainer.innerHTML = '';

    domain.topics.forEach(topic => {
        const card = document.createElement('div');
        card.className = 'topic-card';
        card.innerHTML = `
            <h3>${topic.name}</h3>
            <p class="topic-desc">${topic.description}</p>
            <details>
                <summary style="cursor: pointer; color: var(--primary-color); font-weight: 600;">Read More</summary>
                <div class="topic-content">${topic.content}</div>
            </details>
        `;
        topicsContainer.appendChild(card);
    });
}

// Practice Questions
function renderPracticeQuestions() {
    const filter = document.getElementById('questionFilter').value;
    const difficultyFilter = document.getElementById('difficultyFilter').value;

    let questions = examData.practiceQuestions;

    if (filter) {
        questions = questions.filter(q => q.domain === filter);
    }
    if (difficultyFilter) {
        questions = questions.filter(q => q.difficulty === difficultyFilter);
    }

    const questionsList = document.getElementById('questionsList');
    questionsList.innerHTML = '';

    questions.forEach((question, index) => {
        const card = document.createElement('div');
        card.className = 'question-card';
        
        const isAnswered = appState.questionsAnswered[question.id];
        const isCorrect = appState.questionsAnswered[question.id] === question.correctAnswer;

        card.innerHTML = `
            <div class="question-header">
                <span>Question ${index + 1}</span>
                <span class="difficulty-badge ${question.difficulty}">${question.difficulty.toUpperCase()}</span>
            </div>
            <div class="question-text">${question.question}</div>
            <ul class="options-list" id="options-${question.id}"></ul>
            <button class="btn-submit" data-question-id="${question.id}" onclick="submitAnswer('${question.id}')">
                ${isAnswered ? 'Change Answer' : 'Submit'}
            </button>
            <div class="explanation" id="explanation-${question.id}">
                <strong>Explanation:</strong> ${question.explanation}
            </div>
        `;

        const optionsList = document.createElement('ul');
        optionsList.className = 'options-list';
        
        question.options.forEach((option, optIndex) => {
            const li = document.createElement('li');
            li.className = 'option';
            
            const isSelected = appState.questionsAnswered[question.id] === optIndex;
            if (isSelected) li.classList.add('selected');
            
            if (isAnswered) {
                if (optIndex === question.correctAnswer) {
                    li.classList.add('correct');
                } else if (isSelected && !isCorrect) {
                    li.classList.add('incorrect');
                }
            }

            li.innerHTML = `
                <input type="radio" name="q-${question.id}" value="${optIndex}" ${isSelected ? 'checked' : ''}>
                <span>${option}</span>
            `;

            li.addEventListener('click', () => {
                document.querySelectorAll(`input[name="q-${question.id}"]`).forEach(r => r.checked = false);
                li.querySelector('input').checked = true;
            });

            optionsList.appendChild(li);
        });

        const existingOptions = card.querySelector(`#options-${question.id}`);
        existingOptions.parentNode.replaceChild(optionsList, existingOptions);
        optionsList.id = `options-${question.id}`;

        if (isAnswered) {
            card.querySelector(`#explanation-${question.id}`).classList.add('show');
        }

        questionsList.appendChild(card);
    });

    // Add event listeners to filters
    document.getElementById('questionFilter').removeEventListener('change', renderPracticeQuestions);
    document.getElementById('difficultyFilter').removeEventListener('change', renderPracticeQuestions);
    
    document.getElementById('questionFilter').addEventListener('change', () => renderPracticeQuestions());
    document.getElementById('difficultyFilter').addEventListener('change', () => renderPracticeQuestions());
}

function submitAnswer(questionId) {
    const checked = document.querySelector(`input[name="q-${questionId}"]:checked`);
    if (!checked) {
        alert('Please select an answer');
        return;
    }

    const answer = parseInt(checked.value);
    const question = examData.practiceQuestions.find(q => q.id === questionId);
    const wasAnswered = appState.questionsAnswered[questionId] !== undefined;

    if (!wasAnswered && answer === question.correctAnswer) {
        appState.correctAnswers++;
    }

    appState.questionsAnswered[questionId] = answer;
    updateProgress();
    renderPracticeQuestions();
}

// Flashcards
function renderFlashcards() {
    const flashcard = document.getElementById('flashcard');
    updateFlashcard();

    flashcard.addEventListener('click', () => {
        flashcard.classList.toggle('flipped');
    });

    document.getElementById('nextBtn').addEventListener('click', () => {
        appState.flashcardIndex = (appState.flashcardIndex + 1) % examData.flashcards.length;
        flashcard.classList.remove('flipped');
        updateFlashcard();
    });

    document.getElementById('prevBtn').addEventListener('click', () => {
        appState.flashcardIndex = (appState.flashcardIndex - 1 + examData.flashcards.length) % examData.flashcards.length;
        flashcard.classList.remove('flipped');
        updateFlashcard();
    });

    document.getElementById('shuffleBtn').addEventListener('click', () => {
        const shuffled = [...examData.flashcards].sort(() => Math.random() - 0.5);
        examData.flashcards = shuffled;
        appState.flashcardIndex = 0;
        flashcard.classList.remove('flipped');
        updateFlashcard();
    });

    document.getElementById('resetBtn').addEventListener('click', () => {
        location.reload();
    });
}

function updateFlashcard() {
    const card = examData.flashcards[appState.flashcardIndex];
    document.getElementById('cardFront').textContent = card.front;
    document.getElementById('cardBack').textContent = card.back;
    document.getElementById('cardCounter').textContent = `${appState.flashcardIndex + 1} / ${examData.flashcards.length}`;
}

// Quizzes
function startQuiz(type, numQuestions, timeLimit) {
    appState.quizActive = true;
    appState.quizAnswers = {};
    
    let questions = [...examData.practiceQuestions];
    if (numQuestions > 0) {
        questions = questions.sort(() => Math.random() - 0.5).slice(0, numQuestions);
    }

    const quizContainer = document.getElementById('quizContainer');
    quizContainer.style.display = 'block';
    document.getElementById('quizTitle').textContent = `${type.toUpperCase()} Quiz (${questions.length} Questions)`;

    renderQuizQuestions(questions, timeLimit);

    if (timeLimit > 0) {
        startQuizTimer(timeLimit);
    }
}

function renderQuizQuestions(questions, timeLimit) {
    const quizContent = document.getElementById('quizContent');
    quizContent.innerHTML = '';

    questions.forEach((question, index) => {
        const card = document.createElement('div');
        card.className = 'question-card';
        card.id = `quiz-q-${question.id}`;
        
        card.innerHTML = `
            <div class="question-header">
                <span>Question ${index + 1}</span>
                <span class="difficulty-badge ${question.difficulty}">${question.difficulty.toUpperCase()}</span>
            </div>
            <div class="question-text">${question.question}</div>
            <ul class="options-list" id="quiz-options-${question.id}"></ul>
        `;

        const optionsList = document.createElement('ul');
        optionsList.className = 'options-list';
        
        question.options.forEach((option, optIndex) => {
            const li = document.createElement('li');
            li.className = 'option';

            li.innerHTML = `
                <input type="radio" name="quiz-q-${question.id}" value="${optIndex}">
                <span>${option}</span>
            `;

            li.addEventListener('click', () => {
                appState.quizAnswers[question.id] = optIndex;
                li.querySelector('input').checked = true;
            });

            optionsList.appendChild(li);
        });

        const existingOptions = card.querySelector(`#quiz-options-${question.id}`);
        existingOptions.parentNode.replaceChild(optionsList, existingOptions);
        optionsList.id = `quiz-options-${question.id}`;

        quizContent.appendChild(card);
    });

    const submitBtn = document.createElement('button');
    submitBtn.className = 'btn btn-primary';
    submitBtn.textContent = 'Submit Quiz';
    submitBtn.onclick = () => finishQuiz(questions);
    quizContent.appendChild(submitBtn);
}

function startQuizTimer(seconds) {
    const timerEl = document.getElementById('quizTimer');
    let remaining = seconds;

    const interval = setInterval(() => {
        const mins = Math.floor(remaining / 60);
        const secs = remaining % 60;
        timerEl.textContent = `⏱ ${mins}:${secs.toString().padStart(2, '0')}`;
        remaining--;

        if (remaining < 0) {
            clearInterval(interval);
            finishQuiz(examData.practiceQuestions);
        }
    }, 1000);
}

function finishQuiz(questions) {
    let correct = 0;
    let answered = 0;

    questions.forEach(question => {
        if (appState.quizAnswers[question.id] !== undefined) {
            answered++;
            if (appState.quizAnswers[question.id] === question.correctAnswer) {
                correct++;
            }
        }
    });

    const percentage = answered > 0 ? Math.round((correct / answered) * 100) : 0;
    const quizContent = document.getElementById('quizContent');
    quizContent.innerHTML = `
        <div class="card" style="text-align: center; padding: 3rem;">
            <h2>Quiz Complete!</h2>
            <p style="font-size: 1.1rem; margin: 1rem 0;">
                You answered <strong>${answered}</strong> out of <strong>${questions.length}</strong> questions correctly.
            </p>
            <p style="font-size: 2rem; color: var(--primary-color); font-weight: bold; margin: 2rem 0;">
                Score: ${percentage}%
            </p>
            <p id="quizFeedback" style="margin: 1rem 0;"></p>
            <button class="btn" onclick="exitQuiz()">Back to Quizzes</button>
        </div>
    `;

    // Show feedback
    const feedbackEl = document.getElementById('quizFeedback');
    if (percentage >= 80) {
        feedbackEl.innerHTML = '🎉 Excellent! You\'re well-prepared!';
        feedbackEl.style.color = 'var(--success-color)';
    } else if (percentage >= 60) {
        feedbackEl.innerHTML = '👍 Good! Keep studying!';
        feedbackEl.style.color = 'var(--secondary-color)';
    } else {
        feedbackEl.innerHTML = '📚 Keep practicing! Review the materials.';
        feedbackEl.style.color = 'var(--danger-color)';
    }

    appState.quizActive = false;
}

function exitQuiz() {
    document.getElementById('quizContainer').style.display = 'none';
    document.getElementById('quizContent').innerHTML = '';
    appState.quizActive = false;
}

// Resources
function renderResources() {
    const resourcesList = document.getElementById('resourcesList');
    resourcesList.innerHTML = '';

    examData.resources.forEach(resource => {
        const item = document.createElement('div');
        item.className = 'resource-item';
        item.innerHTML = `
            <div class="resource-info">
                <h3>${resource.title}</h3>
                <div class="resource-category">${resource.category}</div>
            </div>
            <a href="${resource.url}" target="_blank" rel="noopener noreferrer">Visit →</a>
        `;
        resourcesList.appendChild(item);
    });
}

// Notes
function toggleNotes() {
    const panel = document.getElementById('notesPanel');
    panel.classList.toggle('open');
}

function saveNotes() {
    const notes = document.getElementById('notesArea').value;
    localStorage.setItem('exam-notes', notes);
    appState.notesSaved = notes;
    alert('Notes saved!');
}

function loadNotes() {
    document.getElementById('notesArea').value = appState.notesSaved;
}

// Global functions for quiz
window.startQuiz = startQuiz;
window.exitQuiz = exitQuiz;
window.submitAnswer = submitAnswer;
window.toggleNotes = toggleNotes;
window.saveNotes = saveNotes;
