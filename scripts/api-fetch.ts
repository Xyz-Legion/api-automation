import axios from 'axios';
import fs from 'fs';
import path from 'path'
import {configJson} from '@config'
const baseurl = process.argv.find(arg => arg.startsWith('baseurl='))?.split('=')[1];

const clientConfg = {
  url: new URL('/openapi.json', baseurl || configJson.baseurl).toString(),
  outputFile: path.join(process.cwd(), './api/demo/openapi.json'),
}
fetch()

async function fetch() {
  try {
    console.log(`Downloading JSON from: ${clientConfg.url}`);
    // Format swagger-ui url for api doc
    // send reqeust to get api doc
    const response = await axios.get(clientConfg.url);
    if (response.status != 200) {
      console.error(`❌ Failed to fetch api doc:`, JSON.stringify(response.data));
      process.exit(1);
    }
    let jsonOutput = response.data
    // Ensure the directory exists; otherwise, fs.writeFileSync will throw an error: ENOENT: no such file or directory
    fs.mkdirSync(path.dirname(clientConfg["outputFile"]), { recursive: true });

    // Now write the file
    fs.writeFileSync(clientConfg["outputFile"], JSON.stringify(jsonOutput, null, 2));
    console.log(`✅  api doc downloaded and saved as /api/demo/openapi.json`);
  } catch (error) {
    console.error(`❌ Failed to download api doc:`, error);
    process.exit(1);
  }
}