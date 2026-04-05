# 🎨 Stitch Prompt Builder - Chrome Extension

A visual prompt builder for Google Stitch that helps non-designers create perfect UI design prompts by selecting design styles, colors, typography, and components through an intuitive card-based interface.

## 📁 File Structure

Your extension folder should contain these files:

```
stitch-prompt-builder/
├── manifest.json          # Extension configuration
├── popup.html            # Main UI interface
├── popup.js              # Interface logic
├── styles.css            # Styling
├── content.js            # Script for Stitch page interaction
├── icon16.png            # Extension icon (16x16)
├── icon48.png            # Extension icon (48x48)
└── icon128.png           # Extension icon (128x128)
```

## 🚀 Installation Steps

### Step 1: Create the Extension Folder

1. Create a new folder on your computer called `stitch-prompt-builder`
2. Copy all the files I provided into this folder:
   - manifest.json
   - popup.html
   - popup.js
   - styles.css
   - content.js

### Step 2: Create Extension Icons

You need 3 icon files. Here are two options:

**Option A: Create Simple Icons (Quick)**

1. Open any image editor (Paint, Preview, Photoshop, etc.)
2. Create a 128x128px image with a colored background and add text "SP" or a paint emoji 🎨
3. Save as `icon128.png`
4. Resize to 48x48px and save as `icon48.png`
5. Resize to 16x16px and save as `icon16.png`

**Option B: Use Online Tools**

1. Go to https://favicon.io/favicon-generator/
2. Generate icons with your preferred design
3. Download and rename them to match the required names above

### Step 3: Load the Extension in Chrome

1. Open Chrome and go to `chrome://extensions/`
2. Enable **"Developer mode"** (toggle in top right corner)
3. Click **"Load unpacked"**
4. Select your `stitch-prompt-builder` folder
5. Your extension is now installed! 🎉

## 💡 How to Use

### Basic Usage

1. Click the extension icon in your Chrome toolbar
2. Select your desired options:
   - **Design Style**: Minimalist, Bento Grid, Neumorphism, etc.
   - **Color Theme**: Dark mode, Light mode, Vibrant, etc.
   - **Typography**: Modern, Elegant, Playful, etc.
   - **Components**: Multiple selections (Navigation, Cards, Forms, etc.)
   - **Layout**: Grid, Single column, Asymmetric, etc.

3. Watch the **Generated Prompt** update in real-time
4. Click **"📋 Copy Prompt"** to copy it to clipboard
5. Paste into Google Stitch!

### Auto-Fill Feature (When on Stitch)

If you're on `stitch.withgoogle.com`:

- After copying, the extension will try to automatically fill the prompt field
- Look for a confirmation notification on the page

### Clear and Start Over

Click **"🗑️ Clear All"** to reset all selections and start fresh.

## 🎯 Features

- **Visual Selection**: No need to remember design terminology
- **Multi-Category**: Combine styles, colors, typography, components, and layouts
- **Live Preview**: See your prompt build as you select options
- **One-Click Copy**: Copy to clipboard instantly
- **Auto-Fill**: Automatically fills Stitch prompt field when possible
- **Clean Interface**: Modern, intuitive design

## 🔧 Customization

You can easily customize the extension by editing the files:

### Add More Design Styles

Edit `popup.html` in the Design Style section:

```html
<div class="card" data-value="your custom style description">
  <div class="card-icon">🎨</div>
  <div class="card-label">Your Style</div>
</div>
```

### Change Colors

Edit the gradient in `styles.css`:

```css
background: linear-gradient(135deg, #YOUR_COLOR_1 0%, #YOUR_COLOR_2 100%);
```

### Modify Prompt Template

Edit the `updatePrompt()` function in `popup.js` to change how the prompt is structured.

## 🐛 Troubleshooting

### Extension doesn't appear

- Make sure all files are in the same folder
- Check that manifest.json is valid (no syntax errors)
- Refresh the extensions page

### Auto-fill doesn't work on Stitch

- The prompt will still be copied to your clipboard
- Paste it manually (Ctrl+V or Cmd+V)
- Stitch's UI might have changed - the content script may need updates

### Icons don't show

- Make sure icon files are named exactly: `icon16.png`, `icon48.png`, `icon128.png`
- Icons must be in the same folder as manifest.json

## 📝 Next Steps

Consider adding:

- More design style options
- Industry-specific templates (E-commerce, SaaS, etc.)
- Save/load favorite combinations
- Export to different formats
- Integration with other AI design tools

## 🤝 Contributing

Feel free to:

- Add more design styles and options
- Improve the UI/UX
- Add new features
- Fix bugs

## 📄 License

Free to use and modify for personal and commercial projects.

---

**Built for developers who want to create great designs without needing to be designers!** 🚀
