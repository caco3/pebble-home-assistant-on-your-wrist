// Common config page utilities

const CONFIG_PASSPHRASE = 'pebble-ha-config-v1';

// PBKDF2 + AES-GCM with SJCL: the page is a data: URL, where browsers offer no crypto.subtle.
// The format is the one of the earlier WebCrypto based settings pages.
function _sjclKey(salt) {
	const bits = sjcl.misc.pbkdf2(CONFIG_PASSPHRASE, sjcl.codec.bytes.toBits(salt), 100000, 256);
	return new sjcl.cipher.aes(bits);
}

function _encrypt(salt, iv, data) {
	const bits = sjcl.mode.gcm.encrypt(_sjclKey(salt), sjcl.codec.bytes.toBits(data), sjcl.codec.bytes.toBits(iv));
	return new Uint8Array(sjcl.codec.bytes.fromBits(bits));
}

function _decrypt(salt, iv, data) {
	const bits = sjcl.mode.gcm.decrypt(_sjclKey(salt), sjcl.codec.bytes.toBits(data), sjcl.codec.bytes.toBits(iv));
	return new Uint8Array(sjcl.codec.bytes.fromBits(bits));
}

async function _compress(str) {
	const stream = new CompressionStream('deflate-raw');
	const writer = stream.writable.getWriter();
	writer.write(new TextEncoder().encode(str));
	writer.close();
	const chunks = [];
	const reader = stream.readable.getReader();
	while (true) {
		const { done, value } = await reader.read();
		if (done) break;
		chunks.push(value);
	}
	const total = chunks.reduce((a, c) => a + c.length, 0);
	const out = new Uint8Array(total);
	let offset = 0;
	for (const c of chunks) { out.set(c, offset); offset += c.length; }
	return out;
}

async function _decompress(bytes) {
	const stream = new DecompressionStream('deflate-raw');
	const writer = stream.writable.getWriter();
	writer.write(bytes);
	writer.close();
	const chunks = [];
	const reader = stream.readable.getReader();
	while (true) {
		const { done, value } = await reader.read();
		if (done) break;
		chunks.push(value);
	}
	const total = chunks.reduce((a, c) => a + c.length, 0);
	const out = new Uint8Array(total);
	let offset = 0;
	for (const c of chunks) { out.set(c, offset); offset += c.length; }
	return new TextDecoder().decode(out);
}

function _toBase64(bytes) {
	let bin = '';
	for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
	return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function _fromBase64(str) {
	str = str.replace(/-/g, '+').replace(/_/g, '/');
	while (str.length % 4) str += '=';
	const bin = atob(str);
	const out = new Uint8Array(bin.length);
	for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
	return out;
}

async function configEncode(obj) {
	const json = JSON.stringify(obj);
	const compressed = await _compress(json);
	const salt = crypto.getRandomValues(new Uint8Array(16));
	const iv = crypto.getRandomValues(new Uint8Array(12));
	const encrypted = _encrypt(salt, iv, compressed);
	const result = new Uint8Array(16 + 12 + encrypted.length);
	result.set(salt, 0);
	result.set(iv, 16);
	result.set(encrypted, 28);
	return _toBase64(result);
}

async function configDecode(str) {
	const bytes = _fromBase64(str);
	const salt = bytes.slice(0, 16);
	const iv = bytes.slice(16, 28);
	const data = bytes.slice(28);
	const json = await _decompress(_decrypt(salt, iv, data));
	return JSON.parse(json);
}


/**
 * Parse JSON-encoded string values in an object in-place.
 * @param {object} obj - The object to process (mutated).
 */
function parseJsonStringValues(obj) {
	if (typeof obj !== 'object' || obj === null) return obj;
	for (const key in obj) {
		const value = obj[key];
		if (typeof value === 'string' && value.length > 1 &&
			(value.charAt(0) === '[' || value.charAt(0) === '{')) {
			try { obj[key] = JSON.parse(value); } catch (e) {}
		}
	}
	return obj;
}
