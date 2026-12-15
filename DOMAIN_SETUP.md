# Using a Custom Domain with GitHub Pages

Your Kubernetes Exam Prep website is currently hosted on GitHub Pages. This guide explains how to use a custom domain name instead of the default GitHub Pages URL.

## 📍 Current URL

**Default GitHub Pages URL:**
```
https://alain-joseph.github.io/kubernetes-exam-prep/
```

## 🌐 Using a Custom Domain

### Option 1: Purchase a Domain

If you don't have a domain yet:
1. Purchase a domain from registrars like:
   - Namecheap
   - GoDaddy
   - Google Domains
   - Bluehost
   - AWS Route 53

### Option 2: Configure GitHub Pages with Your Domain

#### Step 1: Point Your Domain to GitHub

**For root domain (example.com):**
Add these DNS A records to your domain registrar:
```
Type: A
Name: @ (or leave blank)
Value: 185.199.108.153
Value: 185.199.109.153
Value: 185.199.110.153
Value: 185.199.111.153
```

**For subdomain (exam.example.com):**
Add this DNS CNAME record:
```
Type: CNAME
Name: exam
Value: alain-joseph.github.io
```

#### Step 2: Create CNAME File in Repository

Create a file named `CNAME` in the root of your repository with your domain:

```
exam.example.com
```

**Using Git:**
```bash
cd /home/aj/workspace/kubernetes-certs
echo "exam.example.com" > CNAME
git add CNAME
git commit -m "Add custom domain configuration"
git push origin main
```

#### Step 3: Configure GitHub Pages

1. Go to your repository: `https://github.com/alain-joseph/kubernetes-exam-prep`
2. Click **Settings** → **Pages**
3. Under "Custom domain", enter your domain: `exam.example.com`
4. Enable **Enforce HTTPS** (highly recommended)
5. GitHub will verify your domain and deploy

### Step 3: Wait for DNS Propagation

- DNS changes can take 1-48 hours to fully propagate
- Check status with:
  ```bash
  nslookup exam.example.com
  dig exam.example.com
  ```

## 🔒 Enable HTTPS

After GitHub verifies your domain:
1. Go to repository **Settings** → **Pages**
2. Check **Enforce HTTPS**
3. GitHub will automatically provision an SSL certificate via Let's Encrypt

## ✅ Verify Configuration

### Check if Domain Points to GitHub
```bash
# For root domain
dig example.com

# Should return: 185.199.108.153, etc.
```

### Check CNAME Record (for subdomain)
```bash
dig exam.example.com CNAME

# Should return: alain-joseph.github.io
```

### Test Your Site
Once DNS propagates, visit your domain:
```
https://exam.example.com
```

## 📋 Recommended Domain Setup

### For Exam Prep Site
**Recommended:** Use a subdomain like:
- `exam.yourdomain.com`
- `cka.yourdomain.com`
- `k8s-prep.yourdomain.com`

**Advantages:**
- Keep root domain for other purposes
- Easy to manage multiple GitHub Pages sites
- Cleaner DNS configuration

### DNS Configuration for Subdomain
```
Type: CNAME
Name: exam              # subdomain
Value: alain-joseph.github.io
```

## 🚀 Common Domain Registrars

### Namecheap
1. Log in to your account
2. Click "Dashboard" → Your domain
3. Click "Manage"
4. Go to "Advanced DNS"
5. Add CNAME record for subdomain or A records for root domain

### GoDaddy
1. Go to your domain management page
2. Click "DNS"
3. Click "Add" under DNS Records
4. Add CNAME or A records

### Google Domains
1. Go to DNS settings
2. Add CNAME record under "Custom records"
3. Configure root domain with the provided instructions

## 📌 Important Notes

- **CNAME file matters:** Make sure CNAME file exists in repo root
- **DNS TTL:** May take time to propagate; use a TTL of 1 hour initially
- **https enforcement:** Only works after GitHub verifies domain
- **Repository name:** Must be `username/domain` for user site (which this is)
- **Automatic deployment:** GitHub automatically redeploys when CNAME is added

## 🔄 Troubleshooting

### Domain not resolving
```bash
# Check DNS
nslookup exam.example.com
dig exam.example.com

# Flush DNS cache (Linux)
sudo systemctl restart systemd-resolved
```

### "www" subdomain not working
Add another CNAME record:
```
Type: CNAME
Name: www
Value: alain-joseph.github.io
```

### GitHub Pages not building
1. Check repository Settings → Pages
2. Verify CNAME file is in repository root
3. Check commit was pushed to main branch
4. Look at GitHub Actions for build errors

### SSL certificate not issued
1. Wait up to 24 hours
2. Ensure domain is properly pointing to GitHub
3. Remove and re-add domain in GitHub Pages settings

## 📚 Additional Resources

- **GitHub Pages Docs:** https://docs.github.com/en/pages
- **GitHub Pages Custom Domain:** https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site
- **GitHub Pages Troubleshooting:** https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages
- **DNS Checker:** https://dnschecker.org/
- **SSL Certificate Checker:** https://www.sslshopper.com/ssl-checker.html

## 🎯 Next Steps

1. Purchase your domain
2. Create CNAME file: `echo "yourdomain.com" > CNAME`
3. Add DNS records (A or CNAME) in registrar
4. Configure GitHub Pages settings
5. Wait for DNS propagation
6. Enable HTTPS
7. Share your custom domain! 🎉

---

**Current Repository:** https://github.com/alain-joseph/kubernetes-exam-prep

**Current GitHub Pages URL:** https://alain-joseph.github.io/kubernetes-exam-prep/

Once configured with a custom domain, your site will be accessible at: `https://yourdomain.com`
