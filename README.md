# AI Summary Generator

A modern web application that uses AI to generate accurate summaries from text or documents. Built with Next.js, Hugging Face AI models, MongoDB, and Prisma.

![AI Summary Generator](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.3-38B2AC?style=for-the-badge&logo=tailwind-css)
![MongoDB](https://img.shields.io/badge/MongoDB-6.0-green?style=for-the-badge&logo=mongodb)

## ✨ Features

- **Multiple Input Methods**: Paste text directly or upload documents (TXT, PDF, DOCX)
- **AI-Powered Summarization**: Uses Hugging Face's BART model for accurate summaries
- **Flexible Summary Length**: Choose between short, medium, or long summaries
- **Smart Chunking**: Automatically handles long documents by splitting and merging
- **Summary History**: All summaries are saved and can be viewed later
- **Dark Mode**: Toggle between light and dark themes
- **Copy & Download**: Easy export options for generated summaries
- **Word Count Statistics**: Track original and summary word counts with reduction percentage

## 🛠️ Tech Stack

- **Frontend & Backend**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: MongoDB
- **ORM**: Prisma
- **AI Model**: Hugging Face Inference API (facebook/bart-large-cnn)
- **File Processing**: pdf-parse, mammoth

## 📦 Installation

### Prerequisites

- Node.js 18+ 
- npm or yarn
- MongoDB database (local or Atlas)
- Hugging Face API key

### Step 1: Clone the Repository

```bash
cd AI-Summary-Generator
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Set Up Environment Variables

Create a `.env` file in the root directory:

```env
# Hugging Face API Key
# Get your API key from https://huggingface.co/settings/tokens
HUGGINGFACE_API_KEY=your_huggingface_api_key_here

# MongoDB Connection String
# For local MongoDB: mongodb://localhost:27017/ai-summary-generator
# For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/ai-summary-generator
DATABASE_URL="mongodb+srv://username:password@cluster.mongodb.net/ai-summary-generator?retryWrites=true&w=majority"
```

### Step 4: Generate Prisma Client and Push Schema

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to MongoDB
npx prisma db push
```

### Step 5: Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in Vercel
3. Add environment variables in Vercel dashboard:
   - `HUGGINGFACE_API_KEY`
   - `DATABASE_URL`
4. Deploy!

### Manual Deployment

```bash
# Build the application
npm run build

# Start production server
npm start
```

## 📁 Project Structure

```
AI-Summary-Generator/
├── app/
│   ├── api/
│   │   ├── history/
│   │   │   └── route.ts      # History CRUD API
│   │   └── summarize/
│   │       └── route.ts      # Main summarization API
│   ├── history/
│   │   └── page.tsx          # History page
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Home page
├── components/
│   ├── FileUpload.tsx        # File upload component
│   ├── Header.tsx            # Navigation header
│   ├── LengthSelector.tsx    # Summary length selector
│   ├── SummaryResult.tsx     # Summary display component
│   ├── TextInput.tsx         # Text input component
│   └── ThemeToggle.tsx       # Dark mode toggle
├── lib/
│   ├── extractText.ts        # File text extraction utilities
│   ├── huggingface.ts        # Hugging Face API integration
│   └── prisma.ts             # Prisma client singleton
├── prisma/
│   └── schema.prisma         # Database schema
├── .env.example              # Environment variables template
├── next.config.js            # Next.js configuration
├── package.json              # Dependencies
├── tailwind.config.ts        # Tailwind configuration
└── tsconfig.json             # TypeScript configuration
```

