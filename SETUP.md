# Setup Guide

## Quick Setup

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd game.Pbl
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the server**
```bash
node server.js
```

4. **Open browser**
```
http://localhost:3000
```

## Default Login

- Username: `piyush`
- Password: `123`

Or register a new account!

## Troubleshooting

### Port already in use
Change PORT in `server.js` line 10

### Cannot find module
Run `npm install` again

### Games not loading
Clear browser cache (Ctrl + Shift + R)

## For Development

The project uses:
- React (loaded from CDN)
- Express for backend
- File-based user storage

Edit files and refresh browser to see changes!
