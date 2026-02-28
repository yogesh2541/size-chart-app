#!/bin/bash
# Size Chart App - Quick Start Commands

echo "🚀 Size Chart App - Quick Start Guide"
echo "====================================="
echo ""

echo "1️⃣  Generate and apply Prisma migration:"
echo "   npx prisma migrate dev --name add_size_chart"
echo ""

echo "2️⃣  View database in Prisma Studio:"
echo "   npx prisma studio"
echo ""

echo "3️⃣  Start development server:"
echo "   npm run dev"
echo ""

echo "4️⃣  Navigate to dashboard:"
echo "   https://localhost:3000/app/size-charts"
echo ""

echo "5️⃣  Or run all at once:"
echo "   npx prisma migrate dev --name add_size_chart && npm run dev"
echo ""

echo "📝 Testing the Dashboard:"
echo "   - Navigate to Size Charts in app nav"
echo "   - Click 'Add Size Chart' (routes to new form - TODO)"
echo "   - After adding charts, view in dashboard"
echo "   - Test Edit and Delete buttons"
echo ""

echo "🔍 Development Tips:"
echo "   - Check terminal for loader/action logs"
echo "   - Use dev tools Network tab to monitor DELETE requests"
echo "   - Check Prisma Studio to verify data"
echo ""

echo "❌ Common Issues:"
echo "   Issue: 'Prisma client not synced'"
echo "   Fix: npx prisma generate"
echo ""
echo "   Issue: 'Migration already exists'"
echo "   Fix: Delete migration in prisma/migrations/ folder"
echo ""
echo "   Issue: 'Database locked'"
echo "   Fix: Close Prisma Studio, restart dev server"
echo ""

echo "✅ All set! Start building! 🎉"
