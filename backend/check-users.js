const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkUsers() {
  try {
    console.log('\n🔍 CHECKING YOUR SIGN UP DATA IN POSTGRESQL DATABASE...\n');
    
    // Get all users
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        created_at: true,
        last_login: true,
        updated_at: true
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    if (users.length === 0) {
      console.log('❌ No users found in database yet.');
      console.log('💡 Sign up at http://localhost:3000/signup to create your first user!');
    } else {
      console.log(`✅ Found ${users.length} user(s) in PostgreSQL database:\n`);
      
      users.forEach((user, index) => {
        console.log(`👤 User ${index + 1}:`);
        console.log(`   ID: ${user.id}`);
        console.log(`   Name: ${user.name}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Created: ${new Date(user.created_at).toLocaleString()}`);
        console.log(`   Last Login: ${user.last_login ? new Date(user.last_login).toLocaleString() : 'Never'}`);
        console.log(`   Updated: ${new Date(user.updated_at).toLocaleString()}`);
        console.log('');
      });
    }

    // Get activity logs
    const activityLogs = await prisma.userActivityLog.findMany({
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      },
      take: 10
    });

    if (activityLogs.length > 0) {
      console.log('📋 Recent Activity Logs:');
      activityLogs.forEach((log, index) => {
        console.log(`   ${index + 1}. ${log.activity_type} by ${log.user.name} (${log.user.email})`);
        console.log(`      Time: ${new Date(log.created_at).toLocaleString()}`);
        console.log(`      IP: ${log.ip_address}`);
        console.log('');
      });
    }

    console.log('🗄️  Database Connection Details:');
    console.log('   Host: localhost:5432');
    console.log('   Database: renexus'); 
    console.log('   Username: postgres');
    console.log('   Password: root');
    console.log('\n📊 View data in Prisma Studio: http://localhost:5555');

  } catch (error) {
    console.error('Error checking users:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUsers(); 