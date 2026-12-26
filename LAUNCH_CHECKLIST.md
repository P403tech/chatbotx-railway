# Checks on Railway before publishing

- [ ] postgres starts, and keeps its data after a redeploy
- [ ] storage starts, and the builder log says "storage bucket created"
- [ ] Builder log says "first admin created", and that login works
- [ ] `demo@example.com` cannot sign in, and sign-up is closed
- [ ] The admin can create or open a workspace
- [ ] An uploaded image shows, and a changed signed link is refused
- [ ] A website chat message appears in the inbox without refreshing
- [ ] A flow with a script step runs
- [ ] The dashboard counts active contacts, and the worker log has no `unknown command 'BF.` lines
- [ ] After redeploying everything, data and login still work
- [ ] Memory and cost read from the Usage page after 24 hours
- [ ] A second deployment from the template itself works with no manual fixes
- [ ] ChatbotX has no objection to the template and the use of its name
