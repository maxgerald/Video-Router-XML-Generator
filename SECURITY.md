# Security Guide for Videohub XML Builder

HTTP response headers below match **`next.config.js`** → **`headers()`**. If you change either place, update the other.

## 🔒 Security Measures Implemented

### 1. **HTTP Security Headers**
- `X-Frame-Options: DENY` - Prevents clickjacking attacks
- `X-Content-Type-Options: nosniff` - Prevents MIME type sniffing
- `Referrer-Policy: strict-origin-when-cross-origin` - Controls referrer information
- `Permissions-Policy` - Restricts browser features (camera, microphone, etc.)
- `X-XSS-Protection: 1; mode=block` - Enables XSS filtering
- `Strict-Transport-Security` - Enforces HTTPS connections
- `Content-Security-Policy` - Restricts resource loading

### 2. **File Upload Security**
- **File Size Limits**: Maximum 10MB per file
- **File Type Validation**: Only CSV and XLSX files allowed
- **MIME Type Validation**: Server-side validation of file content
- **Extension Validation**: File extension must match declared type
- **Content Sanitization**: All uploaded content is processed safely

### 3. **URL Import Security**
- **Domain Whitelist**: Only trusted domains allowed (Google, Microsoft)
- **HTTPS Only**: All URL imports must use HTTPS
- **Request Timeouts**: 30-second timeout to prevent hanging requests
- **Size Limits**: 10MB maximum for URL imports
- **User-Agent**: Identifiable user agent for requests

### 4. **Input Validation**
- **Zod Schemas**: All user inputs validated with strict schemas
- **Type Safety**: TypeScript ensures type safety throughout
- **Range Validation**: Port numbers validated against device limits
- **Sanitization**: All text inputs are properly sanitized

### 5. **API Security**
- **POST `/api/generate`**: Rejects requests when **`Content-Length`** exceeds **10MB** (same order of magnitude as import limits; see **`lib/generateApiConstants.ts`**).
- **Request Size Limits**: Additional limits enforced by Next.js / hosting
- **Error Handling**: No sensitive information in error messages
- **Rate Limiting**: Built into Next.js framework
- **CORS**: Properly configured for cross-origin requests

### 6. **Dependency Security**
- **Regular Audits**: Use `npm audit` to check for vulnerabilities
- **Version Pinning**: Dependencies pinned to specific versions
- **Package Lock**: `package-lock.json` ensures reproducible builds
- **Security Scripts**: Automated security checks in package.json

## 🛡️ Security Best Practices

### For Developers:
1. **Regular Security Audits**: Run `npm run security:audit` regularly
2. **Dependency Updates**: Keep dependencies updated, but test thoroughly
3. **Code Reviews**: Review all code changes for security issues
4. **Environment Variables**: Never commit secrets to version control
5. **Production Builds**: Always use production builds for deployment

### For Deployment:
1. **HTTPS Only**: Always deploy with HTTPS enabled
2. **Environment Variables**: Use secure environment variable management
3. **Server Security**: Keep server software updated
4. **Monitoring**: Monitor for unusual activity or errors
5. **Backups**: Regular backups of important data

## 🚨 Security Incident Response

### If You Suspect a Security Issue:
1. **Immediate Action**: Take the application offline if necessary
2. **Assessment**: Determine the scope and impact
3. **Containment**: Prevent further damage
4. **Investigation**: Analyze logs and identify the cause
5. **Recovery**: Implement fixes and restore service
6. **Documentation**: Document the incident and lessons learned

### Contact Information:
- **Security Issues**: Report to the development team immediately
- **Dependencies**: Check npm security advisories regularly
- **Updates**: Subscribe to security bulletins for all dependencies

## 📋 Security Checklist

### Before Deployment:
- [ ] Run `npm run security:check`
- [ ] Verify all security headers are present
- [ ] Test file upload restrictions
- [ ] Validate URL import security
- [ ] Check environment variables
- [ ] Review error messages for information leakage
- [ ] Test with malicious inputs
- [ ] Verify HTTPS configuration

### Regular Maintenance:
- [ ] Weekly: Run `npm audit`
- [ ] Monthly: Update dependencies
- [ ] Quarterly: Security review
- [ ] Annually: Penetration testing

## 🔍 Security Monitoring

### Logs to Monitor:
- Failed file uploads
- Invalid URL import attempts
- Large file uploads
- Unusual request patterns
- Error rates

### Alerts to Set Up:
- High error rates
- Unusual traffic patterns
- Failed authentication attempts
- Large file uploads
- Invalid file type uploads

## 📚 Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Next.js Security](https://nextjs.org/docs/advanced-features/security-headers)
- [npm Security](https://docs.npmjs.com/cli/v8/commands/npm-audit)
- [Node.js Security](https://nodejs.org/en/docs/guides/security/)

---

**Remember**: Security is an ongoing process, not a one-time setup. Regular reviews and updates are essential to maintain a secure application.
