## ADDED Requirements

### Requirement: Installation access help SHALL disclose a runtime contact route
Access help SHALL read a validated public installation contact without authentication, distinguish missing configuration from an unavailable service, and explicitly state that automatic password reset is unavailable. The response SHALL disclose no account-specific information.

#### Scenario: Contact configured
- **WHEN** an anonymous visitor opens sign-in help with a valid operator contact configured
- **THEN** a keyboard-accessible contact link is displayed

#### Scenario: Contact absent or invalid
- **WHEN** the setting is absent or invalid
- **THEN** no contact link is displayed and the operator configuration need is stated

#### Scenario: Service unavailable
- **WHEN** fetching the contact fails
- **THEN** help offers a retry without claiming the installation is unconfigured
