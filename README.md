# Kubernetes Certification Exam Prep Website

A comprehensive, interactive web-based study platform for Kubernetes certification exams (CKA, CKAD, CKKS).

## 🌟 Features

### Study Materials
- **5 Exam Domains** with detailed study content:
  - Cluster Architecture, Installation & Configuration (25%)
  - Services & Networking (20%)
  - Workloads & Scheduling (15%)
  - Storage (10%)
  - Troubleshooting (30%)

### Practice Questions
- 10+ practice questions organized by domain and difficulty
- Instant feedback with detailed explanations
- Track your answers and performance
- Filter by domain and difficulty level

### Interactive Flashcards
- 10+ key concept flashcards
- Flip animation to reveal answers
- Navigation controls (prev/next)
- Shuffle feature for random review
- Track progress

### Timed Quizzes
- Quick Quiz (5 questions, 10 minutes)
- Standard Quiz (10 questions, 20 minutes)
- Full Exam (all questions, untimed)
- Real-time timer with auto-submit
- Instant score and feedback

### Progress Tracking
- Dashboard showing overall progress
- Accuracy tracking
- Questions answered counter
- Study streak tracking
- Persistent storage using localStorage

### Learning Resources
- Curated links to official documentation
- External study materials
- Reference guides
- Official certifications

### Personal Notes
- Floating notes panel
- Save notes locally
- Quick access while studying

## 🚀 Getting Started

### Online (GitHub Pages)
Simply open `index.html` in your browser or deploy to GitHub Pages.

### Deployment to GitHub Pages

1. Create a GitHub repository named `kubernetes-exam-prep`
2. Clone this project into your repository
3. Push to GitHub
4. Enable GitHub Pages in repository settings
5. Access your site at: `https://yourusername.github.io/kubernetes-exam-prep`

### Local Development

No build step required! Just open `index.html` in a modern web browser.

```bash
# Simply open in browser
open index.html
# or
firefox index.html
```

## 📁 Project Structure

```
kubernetes-certs/
├── index.html          # Main HTML structure
├── styles.css          # Styling and responsive design
├── app.js              # Main application logic
├── data.js             # Exam content and questions
├── package.json        # Project metadata
└── README.md          # This file
```

## 🔄 Data Structure

All study materials, questions, and flashcards are defined in `data.js`. The structure includes:

- **Domains**: 5 exam domains with topics and content
- **Practice Questions**: Multiple choice with explanations
- **Flashcards**: Front/back learning cards
- **Resources**: External learning links

## 💾 Data Persistence

The application uses browser `localStorage` to save:
- Answers to practice questions
- Quiz scores
- Personal notes
- Progress tracking

Data is stored locally and persists across sessions.

## 📱 Responsive Design

The site is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones
- All modern browsers (Chrome, Firefox, Safari, Edge)

## 🎓 Exam Coverage

### Cluster Architecture (25%)
- RBAC management
- Cluster creation with kubeadm
- High availability control planes
- Infrastructure preparation
- Cluster lifecycle management

### Services & Networking (20%)
- Service types (ClusterIP, NodePort, LoadBalancer)
- Network policies
- DNS and service discovery
- Ingress controllers
- Gateway API

### Workloads & Scheduling (15%)
- Deployment rolling updates
- ConfigMaps and Secrets
- Pod autoscaling
- Pod admission and scheduling
- Resource limits and affinity

### Storage (10%)
- Volume types and access modes
- Persistent volumes and claims
- Storage classes
- Dynamic provisioning
- Reclaim policies

### Troubleshooting (30%)
- Cluster troubleshooting
- Node diagnostics
- Pod troubleshooting
- Application debugging
- Resource monitoring

## 🛠 Customization

### Add Study Topics
Edit `data.js` and add to the `topics` array within any domain:

```javascript
{
  id: "new-topic",
  name: "Topic Name",
  description: "Short description",
  content: `<h3>Content here</h3><p>HTML content</p>`
}
```

### Add Practice Questions
Add to the `practiceQuestions` array in `data.js`:

```javascript
{
  id: "q11",
  domain: "cluster-architecture",
  difficulty: "medium",
  question: "Your question here?",
  options: ["Option 1", "Option 2", "Option 3", "Option 4"],
  correctAnswer: 0,
  explanation: "Detailed explanation here..."
}
```

### Add Flashcards
Add to the `flashcards` array in `data.js`:

```javascript
{
  id: "fc11",
  front: "Question?",
  back: "Answer here"
}
```

### Add Resources
Add to the `resources` array in `data.js`:

```javascript
{
  title: "Resource Title",
  url: "https://example.com",
  category: "Official"
}
```

## 🎨 Styling

The application uses CSS custom properties (variables) for easy theming:

```css
--primary-color: #326ce5
--secondary-color: #f9a825
--danger-color: #e74c3c
--success-color: #27ae60
```

Edit these in `styles.css` to change colors throughout the site.

## 🤝 Contributing

Feel free to:
- Add more study materials
- Contribute practice questions
- Improve explanations
- Suggest new features
- Report bugs

## 📄 License

MIT License - Feel free to use and modify for personal and educational use.

## 📚 Resources Used

- [Kubernetes Official Documentation](https://kubernetes.io/docs/)
- [CNCF CKA Curriculum](https://www.cncf.io/certification/cka/)
- [Linux Foundation Training](https://training.linuxfoundation.org/)

## 🎯 Study Tips

1. **Read Carefully**: Read each question twice before answering
2. **Understand Concepts**: Don't memorize; understand why answers are correct
3. **Practice Regularly**: Use quizzes weekly to track progress
4. **Review Weak Areas**: Focus on domains with lower scores
5. **Use Flashcards**: Review flashcards daily for retention
6. **Take Notes**: Use the notes feature to record important concepts
7. **Review Explanations**: Read detailed explanations after each question

## ⏰ Recommended Study Plan

**Week 1-2**: Learn fundamentals
- Read all study materials
- Review flashcards daily
- Take 2-3 quick quizzes

**Week 3-4**: Practice and review
- Solve practice questions
- Review weak areas
- Take standard quizzes

**Week 5**: Final preparation
- Take full exams
- Review all incorrect answers
- Focus on weak domains

## ❓ FAQ

**Q: Is this officially endorsed by CNCF?**
A: No, this is a community study tool. Always refer to official documentation.

**Q: Can I use this offline?**
A: Yes! The site works completely offline. Just download and open in browser.

**Q: How often is content updated?**
A: Content is regularly updated to match current exam requirements.

**Q: Can I export my progress?**
A: Currently, progress is stored in browser localStorage. You can manually save your notes.

## 🔗 External Links

- [Kubernetes.io](https://kubernetes.io/)
- [CNCF Certifications](https://www.cncf.io/certification/)
- [Linux Foundation Training](https://training.linuxfoundation.org/)

---

Good luck with your Kubernetes certification! 🚀
