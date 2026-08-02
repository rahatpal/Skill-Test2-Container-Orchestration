const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());
const port = 3003;

app.get('/health', (req, res) => {
  res.json({ status: 'Gateway Service is healthy' });
});

app.get('/api/users', async (req, res) => {
  try {
    const response = await axios.get('http://user-service:3000/users');
    console.log('Gateway -> user-service: success');
    res.json(response.data);
  } catch (error) {
    console.error('Gateway -> user-service: failed', error.message);
    res.status(500).json({ error: 'Error fetching users' });
  }
});

app.get('/api/products', async (req, res) => {
  try {
    const response = await axios.get('http://product-service:3001/products');
    console.log('Gateway -> product-service: success');
    res.json(response.data);
  } catch (error) {
    console.error('Gateway -> product-service: failed', error.message);
    res.status(500).json({ error: 'Error fetching products' });
  }
});

app.get('/api/orders', async (req, res) => {
  try {
    const response = await axios.get('http://order-service:3002/orders');
    console.log('Gateway -> order-service: success');
    res.json(response.data);
  } catch (error) {
    console.error('Gateway -> order-service: failed', error.message);
    res.status(500).json({ error: 'Error fetching orders' });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    const response = await axios.post('http://order-service:3002/orders', req.body);
    console.log('Gateway -> order-service POST: success');
    res.json(response.data);
  } catch (error) {
    console.error('Gateway -> order-service POST: failed', error.message);
    res.status(500).json({ error: 'Error creating order' });
  }
});

app.listen(port, () => console.log(`Gateway service running on port ${port}`));
