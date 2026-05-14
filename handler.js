const axios = require('axios');
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const dynamoDb = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.DYNAMODB_TABLE;
const CLIENT_ID = process.env.SHOPIFY_CLIENT_ID;
const CLIENT_SECRET = process.env.SHOPIFY_CLIENT_SECRET;
const REDIRECT_URI = process.env.SHOPIFY_REDIRECT_URI;

module.exports.auth = async (event) => {
  try {
    const { shop } = event.queryStringParameters || {};

    if (!shop) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing shop parameter' }),
      };
    }

    const authUrl = `https://${shop}/admin/oauth/authorize?client_id=${CLIENT_ID}&redirect_uri=${REDIRECT_URI}`;

    return {
      statusCode: 302,
      headers: {
        Location: authUrl,
      },
    };
  } catch (error) {
    console.error('Error during Shopify auth redirect:', error.message);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Internal Server Error' }),
    };
  }
};

module.exports.callback = async (event) => {
  try {
    const { shop, code } = event.queryStringParameters || {};

    if (!shop || !code) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing shop or code parameter' }),
      };
    }

    // Đổi code lấy access_token
    const response = await axios.post(`https://${shop}/admin/oauth/access_token`, {
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      code: code,
    });

    const accessToken = response.data.access_token;

    // Lưu vào DynamoDB theo shop
    await dynamoDb.send(
      new PutCommand({
        TableName: TABLE_NAME,
        Item: {
          shop: shop,
          accessToken: accessToken,
          updatedAt: new Date().toISOString(),
        },
      })
    );

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'text/html',
      },
      body: '<h1>App installed successfully!</h1>',
    };
  } catch (error) {
    console.error('Error during Shopify authentication:', error.response?.data || error.message);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Internal Server Error' }),
    };
  }
};
