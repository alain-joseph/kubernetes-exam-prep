# Essential Linux Commands for CKA Exam

The CKA exam heavily tests troubleshooting skills that require Linux command-line proficiency. Master these commands and you'll handle system administration tasks efficiently.

---

## 🚀 System Information Commands

```bash
# System information
uname -a                    # Kernel and system info
uname -r                    # Kernel release
hostnamectl                 # Hostname and OS info
cat /etc/os-release         # OS release information
lsb_release -a              # Linux Standard Base info
cat /proc/version           # Kernel version

# CPU information
nproc                       # Number of processors
lscpu                       # CPU details
cat /proc/cpuinfo           # Detailed CPU info
top                         # Real-time process monitoring
htop                        # Interactive process viewer

# Memory information
free -h                     # Memory usage (human readable)
free -m                     # Memory usage in MB
cat /proc/meminfo           # Detailed memory info
vmstat                      # Virtual memory stats

# Disk information
df -h                       # Disk space (human readable)
df -Th                      # Disk space with file type
du -sh /path/                # Directory size
lsblk                       # Block device information
fdisk -l                    # Partition table info

# System uptime
uptime                      # System uptime
w                           # Who's logged in and uptime
last                        # Last logins
lastlog                     # Last login info per user
```

---

## 📁 File & Directory Operations

### Navigation
```bash
pwd                         # Print working directory
cd /path/to/dir             # Change directory
cd ~                        # Home directory
cd -                        # Previous directory
cd ..                       # Parent directory
ls                          # List directory contents
ls -la                      # List with details and hidden files
ls -lh                      # List with human-readable sizes
tree                        # Tree view of directories
find /path -name "*.txt"    # Find files
locate filename             # Locate file by name
which command               # Find command location
whereis command             # Find command, source, man pages
```

### File Operations
```bash
mkdir dirname               # Create directory
mkdir -p /path/to/dir       # Create nested directories
touch filename              # Create empty file
cp source destination       # Copy file
cp -r source/ destination/  # Copy directory recursively
mv source destination       # Move/rename file
rm filename                 # Remove file
rm -rf directory/           # Remove directory recursively
rm -f filename              # Force remove (no confirmation)
rmdir dirname               # Remove empty directory
```

### File Content
```bash
cat filename                # Display file content
cat > filename              # Create file from stdin (Ctrl+D to end)
cat file1 file2             # Concatenate files
head filename               # First 10 lines
head -n 20 filename         # First 20 lines
tail filename               # Last 10 lines
tail -n 20 filename         # Last 20 lines
tail -f filename            # Follow file (like tail -f)
wc -l filename              # Count lines
wc -w filename              # Count words
wc -c filename              # Count characters
```

---

## 🔍 Text Processing & Search

### grep (Search)
```bash
grep "pattern" filename     # Find lines matching pattern
grep -i "pattern" file      # Case-insensitive search
grep -n "pattern" file      # Show line numbers
grep -c "pattern" file      # Count matching lines
grep -v "pattern" file      # Inverse match (lines NOT matching)
grep -r "pattern" /path/    # Recursive search in directory
grep -E "pattern1|pattern2" file  # Extended regex (OR)
grep "^pattern" file        # Lines starting with pattern
grep "pattern$" file        # Lines ending with pattern
```

### sed (Stream Editor)
```bash
sed 's/old/new/' file       # Replace first occurrence per line
sed 's/old/new/g' file      # Replace all occurrences (global)
sed 's/old/new/2' file      # Replace 2nd occurrence
sed -i 's/old/new/g' file   # In-place edit
sed -n '5,10p' file         # Print lines 5-10
sed '5d' file               # Delete line 5
sed -e 's/old/new/' -e 's/foo/bar/' file  # Multiple substitutions
```

### awk (Text Processing)
```bash
awk '{print $1}' file       # Print first field
awk '{print $NF}' file      # Print last field
awk -F: '{print $1}' /etc/passwd  # Use colon as delimiter
awk '{sum+=$1} END {print sum}' file  # Sum column
awk 'NR==5' file            # Print line 5
awk 'NR>5 && NR<=10' file   # Print lines 5-10
awk '{print NF}' file       # Print number of fields
```

### Other Tools
```bash
sort filename               # Sort lines
sort -n file                # Numeric sort
sort -r file                # Reverse sort
sort -k2 file               # Sort by column 2
uniq file                   # Remove duplicate consecutive lines
sort file | uniq            # Sort and remove duplicates
cut -d: -f1 /etc/passwd     # Cut specific field (delimiter :)
paste file1 file2           # Merge files side by side
tr 'a-z' 'A-Z' < file       # Translate characters (lowercase to uppercase)
```

---

## 🔐 Permissions & Ownership

### File Permissions
```bash
chmod 644 filename          # Owner: read/write, Others: read
chmod 755 filename          # Owner: rwx, Others: rx
chmod u+x filename          # Add execute for user
chmod g+w filename          # Add write for group
chmod o-r filename          # Remove read for others
chmod -R 755 directory/     # Recursive permissions
umask 022                   # Set default permissions

# Permission reference:
# r (read) = 4
# w (write) = 2
# x (execute) = 1
# User | Group | Others
# 755 = rwx | r-x | r-x
# 644 = rw- | r-- | r--
```

### Ownership
```bash
chown user filename         # Change owner
chown user:group filename   # Change owner and group
chown -R user:group dir/    # Recursive change
chgrp group filename        # Change group
```

---

## 👥 User & Group Management

```bash
# User information
whoami                      # Current user
id                          # User ID and groups
id username                 # User ID of specific user
groups username             # Groups of user
cat /etc/passwd             # All users
cat /etc/shadow             # User passwords (root only)
cat /etc/group              # All groups

# User management (root)
useradd username            # Add user
useradd -m username         # Add user with home directory
userdel username            # Delete user
userdel -r username         # Delete user and home directory
passwd username             # Change password
usermod -aG group user      # Add user to group
usermod -s /bin/bash user   # Change user shell

# Group management (root)
groupadd groupname          # Create group
groupdel groupname          # Delete group
gpasswd -a user group       # Add user to group
gpasswd -d user group       # Remove user from group
```

---

## 🔧 Process Management

### Process Information
```bash
ps                          # Current user processes
ps aux                      # All processes (detailed)
ps aux | grep nginx         # Find specific process
ps -ef                      # All processes with full format
ps -ef --forest             # Process tree
pgrep processname           # Find process ID
pidof processname           # Find process ID
top                         # Real-time processes
htop                        # Interactive process viewer
```

### Process Control
```bash
# Foreground/Background
command &                   # Run in background
jobs                        # List background jobs
fg %1                       # Bring job 1 to foreground
bg %1                       # Resume job 1 in background
Ctrl+Z                      # Suspend current process

# Kill/Terminate
kill PID                    # Terminate process
kill -9 PID                 # Force kill process
kill -15 PID                # SIGTERM (graceful)
killall processname         # Kill all processes by name
pkill -f pattern            # Kill by pattern matching

# Process priority
nice -n 10 command          # Run with lower priority
renice -n 10 -p PID         # Change priority of running process
```

---

## 📡 Network Commands

### Network Configuration
```bash
# IP configuration
ip addr                     # Show IP addresses
ip addr show eth0           # Show specific interface
ip route                    # Show routing table
ifconfig                    # Network interfaces (deprecated)
iwconfig                    # Wireless interfaces
hostname                    # Show hostname
hostname -I                 # Show IP addresses
nmcli device                # Network manager info
nmcli connection            # Connection info
```

### Network Testing
```bash
ping hostname               # Test connectivity
ping -c 5 hostname          # Send 5 pings
traceroute hostname         # Trace route to host
tracepath hostname          # Trace path (doesn't need root)
nslookup hostname           # DNS lookup
nslookup hostname 8.8.8.8   # DNS lookup with specific DNS
dig hostname                # DNS lookup with details
dig +short hostname         # Short DNS lookup
host hostname               # DNS lookup
```

### Connection Information
```bash
netstat                     # Show connections (deprecated)
netstat -tlnp               # Listen sockets with PIDs
netstat -tnp                # TCP connections with PIDs
netstat -an | grep LISTEN   # Listening ports
ss                          # Socket statistics
ss -tlnp                    # Listen sockets with PIDs
ss -tnp                     # TCP connections with PIDs
curl http://url             # Test HTTP connectivity
wget http://url             # Download file
nc -zv hostname port        # Test port connectivity
```

### Port & Service Information
```bash
lsof -i :8080               # Show process listening on port 8080
lsof -p PID                 # Show files opened by process
netstat -tlnp | grep :8080  # Show what's on port 8080
ss -tlnp | grep :8080       # Socket stat for port 8080
```

---

## 🔐 SSH & Remote Access

```bash
# SSH connection
ssh user@host               # SSH to remote host
ssh -i keyfile user@host    # SSH with specific key
ssh -p 2222 user@host       # SSH on custom port
scp file user@host:/path/   # Copy file to remote
scp user@host:/path/ file   # Copy file from remote
scp -r dir/ user@host:/path/  # Copy directory

# Key generation
ssh-keygen -t rsa           # Generate RSA key
ssh-keygen -t ed25519       # Generate ED25519 key
ssh-keygen -l -f keyfile    # Show key fingerprint
ssh-copy-id -i key user@host  # Copy public key to remote

# Key management
cat ~/.ssh/id_rsa.pub       # Show public key
chmod 600 ~/.ssh/id_rsa     # Set private key permissions
chmod 644 ~/.ssh/id_rsa.pub # Set public key permissions
chmod 700 ~/.ssh            # Set .ssh directory permissions
ssh-add keyfile             # Add key to agent
ssh-add -l                  # List keys in agent
```

---

## 📦 Package Management

### APT (Debian/Ubuntu)
```bash
apt update                  # Update package list
apt upgrade                 # Upgrade packages
apt install package         # Install package
apt remove package          # Remove package
apt purge package           # Remove package and config
apt autoremove              # Remove unused dependencies
apt search package          # Search for package
apt show package            # Show package info
apt list --installed        # List installed packages
dpkg -l                     # List installed packages
```

### YUM (CentOS/RHEL)
```bash
yum update                  # Update packages
yum install package         # Install package
yum remove package          # Remove package
yum search package          # Search for package
yum info package            # Show package info
yum list installed          # List installed packages
rpm -qa                     # List installed packages
rpm -qa | grep package      # Find specific package
```

---

## 🔄 Service Management (systemd)

```bash
# Service control
systemctl start service     # Start service
systemctl stop service      # Stop service
systemctl restart service   # Restart service
systemctl reload service    # Reload service config
systemctl status service    # Service status
systemctl enable service    # Enable auto-start at boot
systemctl disable service   # Disable auto-start at boot
systemctl is-active service # Check if running
systemctl is-enabled service  # Check if enabled

# Service information
systemctl list-units        # List all units
systemctl list-units --type=service  # List services
systemctl list-unit-files   # List unit files
systemctl cat service       # Show service file content
systemctl show service      # Show service properties

# Logging
journalctl                  # View system journal
journalctl -u service       # Logs for specific service
journalctl -n 50            # Last 50 lines
journalctl -f               # Follow logs
journalctl --since "1 hour ago"  # Logs since time
journalctl --until "1 hour ago"  # Logs until time
journalctl -p err           # Error level logs
journalctl -b               # Boot logs
```

---

## 🔐 sudo (Privilege Escalation)

```bash
sudo command                # Run command as root
sudo -u user command        # Run as specific user
sudo -i                     # Interactive root shell
sudo -s                     # Root shell
sudo -l                     # Show allowed commands
sudo visudo                 # Edit sudoers file (safely)
sudo -k                     # Forget password
sudo -v                     # Extend sudo timeout
```

---

## 📚 File & Directory Compression

```bash
# tar
tar -cf archive.tar files   # Create tar archive
tar -xf archive.tar         # Extract tar archive
tar -tf archive.tar         # List tar contents
tar -czf archive.tar.gz files  # Create gzip tar
tar -xzf archive.tar.gz     # Extract gzip tar
tar -cjf archive.tar.bz2 files  # Create bzip2 tar
tar -xjf archive.tar.bz2    # Extract bzip2 tar

# gzip
gzip filename               # Compress file
gunzip filename.gz          # Decompress file
gzip -c file > file.gz      # Compress, keep original

# zip
zip -r archive.zip files/   # Create zip archive
unzip archive.zip           # Extract zip archive
unzip -l archive.zip        # List zip contents
```

---

## 🎯 Environment & Shell

```bash
# Environment variables
env                         # Show environment variables
echo $VAR                   # Display variable value
export VAR=value            # Set environment variable
export PATH=$PATH:/new/path # Add to PATH
unset VAR                   # Remove variable
env | grep VAR              # Find specific variable
set                         # Show shell variables

# Configuration files
source ~/.bashrc            # Load bashrc
source ~/.bash_profile      # Load bash_profile
source ~/.profile           # Load profile
. ~/.bashrc                 # Source file (alternative)
```

---

## 📝 Redirection & Piping

```bash
# Redirection
command > file              # Redirect stdout to file
command >> file             # Append stdout to file
command 2> file             # Redirect stderr to file
command &> file             # Redirect stdout and stderr
command 2>&1                # Redirect stderr to stdout
command < input.txt         # Redirect stdin from file

# Piping
command1 | command2         # Pipe output of command1 to command2
command1 | tee file         # Pipe and save to file
command1 | head             # First 10 lines of output
command1 | tail             # Last 10 lines of output
command1 | sort             # Sort output
command1 | uniq             # Remove duplicates
command1 | grep pattern     # Filter output
```

---

## 🔎 Finding & Locating Files

```bash
find /path -name filename   # Find file by name
find /path -type f -name "*.txt"  # Find .txt files
find /path -type d -name dirname  # Find directories
find /path -size +10M       # Find files larger than 10MB
find /path -newer file      # Find files modified after file
find /path -mtime -7        # Modified in last 7 days
find /path -exec command {} \;  # Execute command on results
find /path | xargs command  # Execute command on piped results

locate filename             # Quick file search (requires updatedb)
whereis command             # Find command, source, man
which command               # Find command in PATH
```

---

## 📊 Performance Monitoring

```bash
# CPU & Process monitoring
top                         # Real-time process view
htop                        # Interactive process viewer
mpstat                      # Processor activity
iostat                      # I/O activity
sar                         # System activity report

# Memory monitoring
free -h                     # Memory usage
vmstat 1 5                  # Virtual memory every 1 sec, 5 times
MemAvailable=$(grep MemAvailable /proc/meminfo | awk '{print $2}')

# Disk I/O
iostat -x 1 5               # Detailed I/O every 1 sec
iotop                       # I/O by process
du -sh /path/               # Directory size
df -h                       # Disk space
```

---

## 🎓 Important for CKA Exam

The following Linux commands are **critical** for CKA troubleshooting:

```bash
# System status
systemctl status kubelet
systemctl status docker
systemctl restart kubelet
journalctl -u kubelet -n 50
journalctl -u kubelet -f

# File inspection
cat /var/log/kubelet.log
tail -f /var/log/kubelet.log
cat /etc/kubernetes/kubelet.conf
cat /etc/kubernetes/pki/ca.crt

# Process checking
ps aux | grep kubelet
ps aux | grep docker
netstat -tlnp | grep 6443
ss -tlnp | grep 10250

# Network debugging
ping 10.0.0.1
curl http://localhost:6443
nslookup kubernetes.default
dig kubernetes.default.svc.cluster.local
nc -zv API_SERVER 6443

# Directory inspection
ls -la /etc/kubernetes/
ls -la /etc/kubernetes/pki/
ls -la /var/lib/kubelet/
ls -la /var/lib/etcd/

# Permission checking
ls -la /etc/kubernetes/pki/
stat /var/lib/kubelet/kubeconfig

# Configuration viewing
cat /etc/kubernetes/admin.conf
cat ~/.kube/config
```

---

## ⚡ Linux Command Speed Tips

```bash
# Use history effectively
history                    # Show command history
!number                    # Run command number from history
!!                         # Run last command
!prefix                    # Run last command starting with prefix
Ctrl+R                     # Search command history

# Command completion
Tab                        # Auto-complete commands and files
Ctrl+A                     # Go to beginning of line
Ctrl+E                     # Go to end of line
Ctrl+U                     # Clear line
Ctrl+K                     # Delete from cursor to end
Ctrl+W                     # Delete word
Ctrl+C                     # Interrupt command
Ctrl+Z                     # Suspend command
Ctrl+L                     # Clear screen (same as clear)

# Useful aliases
alias l='ls -la'
alias ll='ls -lah'
alias ..='cd ..'
alias ...='cd ../..'
alias df='df -h'
alias du='du -sh'
alias ps='ps aux'
```

---

## 🎯 CKA Exam Command Checklist - Linux

Before the exam, ensure you can quickly run:

- [ ] `systemctl status kubelet`, `systemctl restart kubelet`
- [ ] `journalctl -u kubelet -n 50`, `journalctl -u kubelet -f`
- [ ] `ps aux | grep kubelet`
- [ ] `netstat -tlnp | grep 6443` or `ss -tlnp | grep 6443`
- [ ] `cat /var/log/kubelet.log`, `tail -f /var/log/kubelet.log`
- [ ] `ls -la /etc/kubernetes/pki/`
- [ ] `cat /etc/kubernetes/admin.conf`
- [ ] `ping API_SERVER`, `curl https://API_SERVER:6443`
- [ ] `ssh node1`, file transfer between nodes
- [ ] `df -h`, `free -h`, `top`
- [ ] `find /path -name "*.log"`
- [ ] `grep -r "pattern" /directory/`
- [ ] `sed -i 's/old/new/' file`

---

**Pro Tip:** These commands should become second nature. Practice them daily until you can execute them without thinking.

Good luck! 🚀
