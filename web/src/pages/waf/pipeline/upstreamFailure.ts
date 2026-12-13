const descriptions: Record<string, [string, string]> = {
  tls_unknown_authority: [
    'HomeWaf 无法验证上游证书的签发机构。请检查上游提供的证书链，或在本服务的「代理与证书」中配置签发 CA。',
    'HomeWaf could not verify the issuer of the upstream certificate. Check the certificate chain or configure the issuing CA in this service’s proxy settings.',
  ],
  tls_hostname_mismatch: ['上游证书与上游地址中的主机名不匹配。', 'The upstream certificate does not match the hostname in the upstream URL.'],
  tls_certificate_time: ['上游证书链中有证书已过期或尚未生效。请检查证书有效期和 HomeWaf 系统时间。', 'A certificate in the upstream chain is expired or not yet valid. Check its validity period and the HomeWaf clock.'],
  tls_certificate_invalid: ['上游 TLS 证书校验失败。请检查证书链和证书用途。', 'Upstream TLS certificate verification failed. Check the certificate chain and its intended usage.'],
  dns_failed: ['HomeWaf 无法解析上游主机名。', 'HomeWaf could not resolve the upstream hostname.'],
  connection_refused: ['上游拒绝了连接。请检查上游地址、端口和监听状态。', 'The upstream refused the connection. Check its address, port and listener.'],
  timeout: ['连接上游或等待上游响应超时。', 'Connecting to the upstream or waiting for its response timed out.'],
  unknown: ['上游转发失败，日志中没有更具体的原因。', 'Upstream forwarding failed. No more specific cause was recorded.'],
};

export function upstreamFailureMessage(code: string, locale = 'zh_CN'): string {
  const text = Object.hasOwn(descriptions, code) ? descriptions[code] : descriptions.unknown;
  return text[locale.startsWith('zh') ? 0 : 1];
}
