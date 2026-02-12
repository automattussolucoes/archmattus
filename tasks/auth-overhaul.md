# Task: Implement Password Auth and Office Signup

This task involves transitioning from Email OTP to standard Password Authentication and implementing a Registration flow for new offices.

## Status: 🚧 IN\_PROGRESS

## Task Breakdown

### 1. Database & Security 🔒
- [ ] Create a more robust 'handle\_new\_user' trigger that handles both new offices and potential team invites.
- [ ] Ensure RLS policies don't block the initial signup flow.
- [ ] Fix the recurring recursion issue in `profiles` and `organizations` tables permanently.
- [ ] Enable Signup/Login via Password in Supabase (Verify Settings).

### 2. Frontend Evolution 🎨
- [ ] **Auth Page Styling**: Ensure a premium "Precision Industrial" aesthetic for all auth screens.
- [ ] **Login Screen**:
    - [ ] Add password input.
    - [ ] Maintain "Login de Teste" for easy dev access.
    - [ ] Improve error handling and user feedback.
- [ ] **Registration Screen**:
    - [ ] Form for Office Name + User Name + Email + Password.
    - [ ] Clear success/error states.
- [ ] **Routing**:
    - [ ] Update `App.tsx` and `ProtectedRoute.tsx` to handle the new flow.

### 3. Polish & Validation ✨
- [ ] Verify profile creation in database after signup.
- [ ] Verify organization creation and linkage.
- [ ] Test login with newly created account.
- [ ] Final UI audit for "WOW" factor.

## Reference Notes
- Demo User: `demo@archtect.com` / `archtect2026`
- Critical Hub: `useAuthStore.ts`
