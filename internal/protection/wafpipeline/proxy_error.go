package wafpipeline

import (
	"context"
	"crypto/tls"
	"crypto/x509"
	"errors"
	"net"
	"syscall"
)

// Keep paths, query strings, certificate material and arbitrary remote error text out of logs.
func upstreamFailureCode(err error) string {
	var authority x509.UnknownAuthorityError
	var hostname x509.HostnameError
	var invalid x509.CertificateInvalidError
	var verification *tls.CertificateVerificationError
	var dns *net.DNSError
	var network net.Error
	switch {
	case errors.As(err, &authority):
		return "tls_unknown_authority"
	case errors.As(err, &hostname):
		return "tls_hostname_mismatch"
	case errors.As(err, &invalid) && invalid.Reason == x509.Expired:
		return "tls_certificate_time"
	case errors.As(err, &verification), errors.As(err, &invalid):
		return "tls_certificate_invalid"
	case errors.As(err, &dns):
		return "dns_failed"
	case errors.Is(err, syscall.ECONNREFUSED):
		return "connection_refused"
	case errors.Is(err, context.DeadlineExceeded), errors.As(err, &network) && network.Timeout():
		return "timeout"
	default:
		return "unknown"
	}
}

// RecordedUpstreamFailure also handles traces saved before the cause was recorded.
func (v Verdict) RecordedUpstreamFailure() string {
	if v.Stage != 5 || v.Status != 502 || v.Reason != "upstream_error" {
		return ""
	}
	switch v.UpstreamFailure {
	case "tls_unknown_authority", "tls_hostname_mismatch", "tls_certificate_time", "tls_certificate_invalid", "dns_failed", "connection_refused", "timeout":
		return v.UpstreamFailure
	default:
		return "unknown"
	}
}
