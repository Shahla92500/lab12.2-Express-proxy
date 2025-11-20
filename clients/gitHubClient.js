const axios = require('axios');
 
const githubClient = axios.create({
  baseURL: 'https://api.github.com',
  headers: {
    'Accept': 'application/vnd.github.v3+json',
    // Note: In a real app, this token would come from an environment variable!
    'Authorization': 'token YOUR_PERSONAL_ACCESS_TOKEN'
  }
});
 
module.exports = githubClient;