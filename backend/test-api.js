// Quick API test script
const testAPI = async () => {
  try {
    console.log('🧪 Testing API Endpoints...');

    // Test 1: Health check (no auth required)
    console.log('\n1️⃣ Testing Health Check:');
    const healthResponse = await fetch('http://localhost:5001/health');
    const healthData = await healthResponse.text();
    console.log('✅ Health Check:', healthData);

    // Test 2: Login to get token
    console.log('\n2️⃣ Testing Login:');
    const loginResponse = await fetch('http://localhost:5001/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'admin@billingsoft.com',
        password: 'admin123'
      })
    });

    if (!loginResponse.ok) {
      const errorText = await loginResponse.text();
      console.log('❌ Login failed:', errorText);
      return;
    }

    const loginData = await loginResponse.json();
    console.log('✅ Login Success:', loginData.success);
    const token = loginData.token;

    // Test 3: Get items with auth
    console.log('\n3️⃣ Testing Items API:');
    const itemsResponse = await fetch('http://localhost:5001/api/items', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!itemsResponse.ok) {
      const errorText = await itemsResponse.text();
      console.log('❌ Items API failed:', errorText);
      return;
    }

    const itemsData = await itemsResponse.json();
    console.log('✅ Items API Success:', itemsData.success);
    console.log('📊 Items Count:', itemsData.data?.length || 0);

    // Test 4: Create item
    console.log('\n4️⃣ Testing Create Item:');
    const createResponse = await fetch('http://localhost:5001/api/items', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: 'API Test Pizza',
        description: 'Test pizza from API script',
        category: 'Test Category',
        sku: 'APITEST001',
        price: 599,
        costPrice: 300,
        stock: 25,
        unit: 'piece',
        tax: 18
      })
    });

    if (!createResponse.ok) {
      const errorText = await createResponse.text();
      console.log('❌ Create Item failed:', errorText);
      return;
    }

    const createData = await createResponse.json();
    console.log('✅ Create Item Success:', createData.success);
    console.log('📦 Created Item ID:', createData.data?.item?._id);

    console.log('\n🎉 All API tests completed successfully!');

  } catch (error) {
    console.error('❌ API Test Error:', error.message);
  }
};

// Run the test
testAPI();