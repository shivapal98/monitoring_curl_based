const axios = require('axios');
const assert = require('assert');

const API_BASE = 'http://127.0.0.1:3001/api';
const VALID_TARGET = 'http://127.0.0.1:3001/api/targets';
const INVALID_TARGET = 'https://this-chick-does-not-exist.com'; // Guaranteed 404/DNS error
const DUPLICATE_TARGET = 'http://127.0.0.1:3001/api/targets';

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function runTests() {
    console.log("🚀 Starting QA Tests...");

    try {
        // Test 1: Add Valid Target
        console.log("\n[Test 1] Adding Valid Target...");
        let res = await axios.post(`${API_BASE}/targets`, { url: VALID_TARGET });
        assert.ok(res.data.targets.includes(VALID_TARGET), "Target list should include the new valid target.");
        console.log("✅ Passed: Valid target added.");

        // Test 2: Add Duplicate Target
        console.log("\n[Test 2] Adding Duplicate Target...");
        res = await axios.post(`${API_BASE}/targets`, { url: DUPLICATE_TARGET });
        const count = res.data.targets.filter(t => t === DUPLICATE_TARGET).length;
        assert.strictEqual(count, 1, "Target list should not contain duplicates.");
        console.log("✅ Passed: Duplicate target handled correctly (no dupes).");

        // Test 3: Add Invalid Target
        console.log("\n[Test 3] Adding Invalid Target...");
        await axios.post(`${API_BASE}/targets`, { url: INVALID_TARGET });
        console.log("✅ Passed: Invalid target added (application allows adding any URL).");

        // Test 4: Wait for Polling Cycle
        console.log("\n[Test 4] Waiting for polling cycle (5 seconds)...");
        await sleep(5000); // Wait for 2.5 cycles

        // Test 5: Verify History Data
        console.log("\n[Test 5] Verifying History Data...");
        res = await axios.get(`${API_BASE}/history`);
        const history = res.data;

        // Check valid target
        assert.ok(history[VALID_TARGET] && history[VALID_TARGET].length > 0, "Should have history for valid target.");
        const validEntry = history[VALID_TARGET][history[VALID_TARGET].length - 1];
        assert.strictEqual(validEntry.status, 200, "Valid target should return 200 OK.");
        console.log(`✅ Passed: Valid target history found (Status: ${validEntry.status}, Latency: ${validEntry.latency}ms).`);

        // Check invalid target
        assert.ok(history[INVALID_TARGET] && history[INVALID_TARGET].length > 0, "Should have history for invalid target.");
        const invalidEntry = history[INVALID_TARGET][history[INVALID_TARGET].length - 1];
        assert.doesNotMatch(String(invalidEntry.status), /^2/, "Invalid target should not be 2xx.");
        console.log(`✅ Passed: Invalid target history found (Status: ${invalidEntry.status}).`);

        // Test 6: Remove Target
        console.log("\n[Test 6] Removing Target...");
        await axios.delete(`${API_BASE}/targets`, { data: { url: VALID_TARGET } });
        res = await axios.get(`${API_BASE}/targets`);
        assert.ok(!res.data.includes(VALID_TARGET), "Target should be removed from list.");
        console.log("✅ Passed: Target removed successfully.");

        // Test 7: Verify History Cleanup
        console.log("\n[Test 7] Verifying History Cleanup...");
        res = await axios.get(`${API_BASE}/history`);
        assert.ok(!res.data[VALID_TARGET], "History for removed target should be deleted.");
        console.log("✅ Passed: History cleaned up.");

        console.log("\n🎉 All QA Tests Passed Successfully!");

    } catch (error) {
        console.error("\n❌ Test Failed:", error.message);
        if (error.response) {
            console.error("Response Data:", error.response.data);
            console.error("Response Status:", error.response.status);
        }
        process.exit(1);
    }
}

runTests();
