# 🚀 VoiceLearn Backend - Render Deployment Guide

## 📋 Prerequisites
- GitHub repository with your code
- Render account (free)
- MongoDB Atlas database
- Google Gemini API key
- Africa's Talking API credentials

## 🔧 Step 1: Prepare Your Repository

Your project is now ready for deployment with:
- ✅ `package.json` with proper start script
- ✅ `render.yaml` for automated deployment
- ✅ `Dockerfile` (optional)
- ✅ Environment variables configured

## 🌐 Step 2: Deploy on Render

### Option A: Using GitHub Integration (Recommended)

1. **Push to GitHub:**
   ```bash
   git add .
   git commit -m "Prepare for Render deployment"
   git push origin main
   ```

2. **Connect to Render:**
   - Go to [render.com](https://render.com)
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select `voicelearn_backend` repository

3. **Configure Deployment:**
   - **Name:** `voicelearn-backend`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free` (or upgrade as needed)

### Option B: Using render.yaml (Automated)

1. **Push with render.yaml:**
   ```bash
   git add render.yaml
   git commit -m "Add Render configuration"
   git push origin main
   ```

2. **Import to Render:**
   - Go to Render Dashboard
   - Click "New +" → "Blueprint"
   - Connect your repository
   - Render will automatically read `render.yaml`

## 🔐 Step 3: Environment Variables

In Render Dashboard → Your Service → Environment, add:

```env
NODE_ENV=production
GEMINI_API_KEY=AIzaSyC1n-unbNGrKMaX0eLdSFIMQpmL3vigut4
MONGO_URI=mongodb+srv://VoiceLearn:voicelearn@cluster0.vjmktyx.mongodb.net/VoiceLearn?retryWrites=true&w=majority&appName=Cluster0
AT_API_KEY=atsk_6b8f868f9dbc13d4c3b1172eef02805b0cee8015afa06688c96a612e4929d5d911466d21
AT_USERNAME=sandbox
AT_SHORTCODE=23604
BASE_URL=https://your-app-name.onrender.com
WEBHOOK_URL=https://your-app-name.onrender.com/api/sms/webhook
```

⚠️ **Replace `your-app-name` with your actual Render app URL**

## 📱 Step 4: Update Africa's Talking Webhook

1. **Get Your Render URL:**
   - After deployment: `https://voicelearn-backend.onrender.com`

2. **Update Webhook in Africa's Talking:**
   - Go to Africa's Talking Dashboard
   - Navigate to SMS → Web Hooks
   - Set Callback URL: `https://voicelearn-backend.onrender.com/api/sms/webhook`

3. **Update Environment Variables:**
   ```env
   BASE_URL=https://voicelearn-backend.onrender.com
   WEBHOOK_URL=https://voicelearn-backend.onrender.com/api/sms/webhook
   ```

## 🧪 Step 5: Test Your Deployment

### Health Check
```bash
curl https://voicelearn-backend.onrender.com/
# Should return: {"message":"Math Buddy API is running!"}
```

### API Endpoints
```bash
# Test students API
curl https://voicelearn-backend.onrender.com/api/students

# Test AI solver
curl -X POST https://voicelearn-backend.onrender.com/api/ai/solve \
  -H "Content-Type: application/json" \
  -d '{"question":"24 ÷ 6"}'

# Test dashboard
curl https://voicelearn-backend.onrender.com/api/students/dashboard/struggles
```

### SMS Testing
Send SMS to your Africa's Talking shortcode to test the complete flow.

## 📊 Step 6: Access Your Dashboards

- **Teacher Dashboard:** `https://voicelearn-backend.onrender.com/dashboard`
- **AI Solver:** `https://voicelearn-backend.onrender.com/test/ai-solver-dashboard.html`
- **Health Check:** `https://voicelearn-backend.onrender.com/test`

## 🔄 Step 7: Frontend Integration

Update your frontend API base URL to:
```javascript
const API_BASE = 'https://voicelearn-backend.onrender.com/api';
```

## 🚨 Important Notes

1. **Free Tier Limitations:**
   - Service sleeps after 15 minutes of inactivity
   - Cold starts take 30-60 seconds
   - 750 hours/month free

2. **Production Considerations:**
   - Upgrade to paid plan for always-on service
   - Enable persistent disk for file storage
   - Set up monitoring and alerts

3. **Security:**
   - Never commit `.env` files
   - Use Render's environment variables
   - Enable CORS for your frontend domain

## 🐛 Troubleshooting

### Common Issues:
1. **Build Fails:** Check Node.js version in `package.json`
2. **Port Issues:** Ensure `process.env.PORT` is used
3. **Database Connection:** Verify MongoDB URI
4. **API Calls Fail:** Check CORS configuration

### Logs:
```bash
# View logs in Render Dashboard
Events → View Logs
```

## 🎉 Success!

Your VoiceLearn backend should now be running on:
`https://voicelearn-backend.onrender.com`

### Next Steps:
1. Update your frontend to use the new API URL
2. Test SMS functionality with real phone numbers
3. Monitor performance and usage
4. Scale up if needed

---

**🔗 Useful Links:**
- [Render Documentation](https://render.com/docs)
- [Node.js on Render](https://render.com/docs/deploy-node-express-app)
- [Environment Variables](https://render.com/docs/environment-variables)