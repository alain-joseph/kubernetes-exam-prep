# Deployment Guide - Kubernetes Exam Prep Website

This guide explains how to deploy your Kubernetes Exam Prep website to various platforms.

## 🚀 Option 1: GitHub Pages (Recommended - Free & Easy)

### Prerequisites
- GitHub account (free)
- Git installed locally

### Steps

1. **Create a GitHub Repository**
   - Go to github.com and create a new repository
   - Name it: `kubernetes-exam-prep`
   - Choose "Public" or "Private"
   - DO NOT initialize with README (we have one)

2. **Clone and Deploy**
   ```bash
   cd /path/to/kubernetes-certs
   git init
   git add .
   git commit -m "Initial commit: Kubernetes exam prep website"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/kubernetes-exam-prep.git
   git push -u origin main
   ```

3. **Enable GitHub Pages**
   - Go to your repository settings
   - Scroll to "GitHub Pages" section
   - Set Source: "Deploy from a branch"
   - Branch: "main"
   - Folder: "/ (root)"
   - Click Save

4. **Access Your Site**
   - Your site will be live at: `https://YOUR_USERNAME.github.io/kubernetes-exam-prep`
   - Wait 1-2 minutes for the site to build and deploy

### Benefits
- ✅ Free hosting
- ✅ No configuration needed
- ✅ HTTPS included
- ✅ Updates automatically on git push
- ✅ Works with custom domains

---

## 🌐 Option 2: Vercel (Free & Fast)

### Prerequisites
- Vercel account (free - https://vercel.com)
- GitHub account connected to Vercel

### Steps

1. **Connect GitHub**
   - Sign up at vercel.com
   - Connect your GitHub account
   - Authorize Vercel

2. **Import Project**
   - Click "New Project"
   - Import from GitHub
   - Select `kubernetes-exam-prep` repository
   - Click Import

3. **Configure**
   - Framework: "Other"
   - Root Directory: "./"
   - Build Command: (leave empty)
   - Output Directory: "./"
   - Click Deploy

4. **Access Your Site**
   - Your site is live at: `https://[project-name].vercel.app`
   - Custom domain can be added in settings

### Benefits
- ✅ Free tier available
- ✅ Very fast CDN
- ✅ Automatic deployments on git push
- ✅ Beautiful dashboard
- ✅ Analytics included

---

## 🔥 Option 3: Netlify (Free & Flexible)

### Prerequisites
- Netlify account (free - https://www.netlify.com)
- GitHub account

### Steps

1. **Connect GitHub**
   - Sign up at netlify.com
   - Click "Connect to Git"
   - Authorize GitHub
   - Select your repository

2. **Configure Build**
   - Build Command: (leave empty)
   - Publish Directory: `./`
   - Click "Deploy site"

3. **Access Your Site**
   - Your site is live at: `https://[random-name].netlify.app`
   - Custom domain can be configured

### Benefits
- ✅ Generous free tier
- ✅ Easy continuous deployment
- ✅ Form handling available
- ✅ Environment variables support
- ✅ Deploy previews for PRs

---

## 💻 Option 4: Self-Hosted (VPS/Server)

### Prerequisites
- Web server (Apache, Nginx)
- SSH access to your server
- Domain name (optional)

### Steps

1. **Copy Files to Server**
   ```bash
   scp -r * user@your-server.com:/var/www/kubernetes-exam-prep/
   ```

2. **Configure Web Server (Nginx)**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       root /var/www/kubernetes-exam-prep;
       index index.html;
       
       location / {
           try_files $uri $uri/ /index.html;
       }
   }
   ```

3. **Enable HTTPS**
   ```bash
   # Using Let's Encrypt
   certbot --nginx -d your-domain.com
   ```

### Benefits
- ✅ Full control
- ✅ Custom domain included
- ✅ No third-party dependencies
- ✅ Can add backend features later

---

## 📱 Option 5: Docker Container

### Create Dockerfile

```dockerfile
FROM node:alpine as builder
WORKDIR /app
COPY . .

FROM nginx:alpine
COPY --from=builder /app /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Build and Run

```bash
docker build -t kubernetes-exam-prep .
docker run -p 8080:80 kubernetes-exam-prep
```

Access at: `http://localhost:8080`

---

## 🔄 Updating Your Site

### After Making Changes

1. **Local Testing** (optional)
   - Open `index.html` in browser
   - Test changes

2. **Commit and Push**
   ```bash
   git add .
   git commit -m "Add new study materials"
   git push
   ```

3. **Automatic Deployment**
   - GitHub Pages: Updates in 1-2 minutes
   - Vercel: Updates in <1 minute
   - Netlify: Updates in 1-2 minutes

---

## 🌍 Custom Domain Setup

### For GitHub Pages

1. Buy domain from registrar (Namecheap, GoDaddy, etc.)
2. Go to repository Settings → Pages
3. Add custom domain in "Custom domain" field
4. Update DNS records (A records pointing to GitHub Pages IPs)
5. Enable HTTPS (automatic)

### For Vercel/Netlify

1. Buy domain
2. Add domain in platform settings
3. Update DNS records as instructed
4. Enable HTTPS (automatic)

---

## 📊 Monitoring and Analytics

### GitHub Pages
- View traffic stats in repository Insights

### Vercel
- Built-in analytics dashboard
- Performance monitoring
- Error tracking

### Netlify
- Analytics in site settings
- Form submissions (if you add forms)
- Deploy logs

---

## ⚠️ Troubleshooting

### Site Not Loading

**Problem**: Blank page or 404 error
**Solution**: 
- Check `.nojekyll` file exists in root
- Verify GitHub Pages is enabled
- Clear browser cache (Ctrl+Shift+Del)

### Styling Not Applied

**Problem**: HTML loads but no CSS
**Solution**:
- Check `styles.css` exists
- Verify path in `index.html`: `href="styles.css"`
- Check browser console for errors

### JavaScript Not Working

**Problem**: Interactive features don't work
**Solution**:
- Check `app.js` and `data.js` exist
- Verify imports in HTML
- Check browser console for errors
- Ensure JavaScript is enabled

### Slow Loading

**Problem**: Site takes too long to load
**Solution**:
- Use CDN (included in Vercel/Netlify)
- Enable compression
- Minimize images
- Use service workers for offline support

---

## 🔐 Security Best Practices

1. **Use HTTPS** - All platforms provide this free
2. **Keep Content Updated** - Review materials regularly
3. **Validate User Input** - If adding backend
4. **No Sensitive Data** - Never commit API keys or passwords
5. **Regular Backups** - Keep local git repository updated

---

## 📈 Growth Tips

1. **Share Your Site**
   - Add to your resume
   - Share on social media
   - Add link to GitHub profile

2. **Engage Community**
   - Accept pull requests for new content
   - Open issues for missing topics
   - Create discussions

3. **Improve Content**
   - Add more practice questions
   - Include video explanations (links)
   - Create practice exams

4. **SEO Optimization**
   - Add meta descriptions
   - Use semantic HTML
   - Include keywords in content

---

## 🎓 Next Steps

After deployment:

1. Test all features thoroughly
2. Share with community
3. Gather feedback
4. Add more study materials
5. Consider monetization options (optional)

---

## 📞 Support

For deployment issues:
- **GitHub Pages**: Check GitHub documentation
- **Vercel**: Visit vercel.com/support
- **Netlify**: Visit netlify.com/support
- **Self-hosted**: Check server provider documentation

---

Good luck deploying your exam prep website! 🚀
