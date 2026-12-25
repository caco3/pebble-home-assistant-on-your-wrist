// Common config page utilities

const CONFIG_PASSPHRASE = 'pebble-ha-config-v1';

async function _deriveKey(salt) {
	const enc = new TextEncoder();
	const keyMaterial = await crypto.subtle.importKey(
		'raw', enc.encode(CONFIG_PASSPHRASE), 'PBKDF2', false, ['deriveKey']
	);
	return crypto.subtle.deriveKey(
		{ name: 'PBKDF2', salt: salt, iterations: 100000, hash: 'SHA-256' },
		keyMaterial,
		{ name: 'AES-GCM', length: 256 },
		false, ['encrypt', 'decrypt']
	);
}

// Same PBKDF2 + AES-GCM format as WebCrypto, for pages without crypto.subtle
function _sjclKey(salt) {
	const bits = sjcl.misc.pbkdf2(CONFIG_PASSPHRASE, sjcl.codec.bytes.toBits(salt), 100000, 256);
	return new sjcl.cipher.aes(bits);
}

async function _encrypt(salt, iv, data) {
	if (crypto.subtle) {
		const key = await _deriveKey(salt);
		return new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data));
	}
	const bits = sjcl.codec.bytes.toBits(data);
	return new Uint8Array(sjcl.codec.bytes.fromBits(sjcl.mode.gcm.encrypt(_sjclKey(salt), bits, sjcl.codec.bytes.toBits(iv))));
}

async function _decrypt(salt, iv, data) {
	if (crypto.subtle) {
		const key = await _deriveKey(salt);
		return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data));
	}
	const bits = sjcl.codec.bytes.toBits(data);
	return new Uint8Array(sjcl.codec.bytes.fromBits(sjcl.mode.gcm.decrypt(_sjclKey(salt), bits, sjcl.codec.bytes.toBits(iv))));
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
	const encrypted = await _encrypt(salt, iv, compressed);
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
	const json = await _decompress(await _decrypt(salt, iv, data));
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
