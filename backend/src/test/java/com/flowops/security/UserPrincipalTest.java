package com.flowops.security;

import com.flowops.entity.Organization;
import com.flowops.entity.User;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class UserPrincipalTest {

    @Test
    void createMapsUserIdentityAndRoleAuthority() {
        UUID userId = UUID.randomUUID();
        UUID organizationId = UUID.randomUUID();
        Organization organization = Organization.builder()
                .id(organizationId)
                .name("Example")
                .slug("example")
                .build();
        User user = User.builder()
                .id(userId)
                .organization(organization)
                .email("employee@example.com")
                .fullName("Example Employee")
                .role(User.Role.EMPLOYEE)
                .build();

        UserPrincipal principal = UserPrincipal.create(user);

        assertEquals(userId, principal.getId());
        assertEquals(organizationId, principal.getOrgId());
        assertEquals("employee@example.com", principal.getUsername());
        assertEquals(User.Role.EMPLOYEE, principal.getRole());
        assertEquals(1, principal.getAuthorities().size());
        assertEquals("ROLE_EMPLOYEE", principal.getAuthorities().iterator().next().getAuthority());
    }

    @Test
    void accountFlagsAreEnabledAndPasswordIsEmpty() {
        UserPrincipal principal = new UserPrincipal(
                UUID.randomUUID(),
                UUID.randomUUID(),
                "user@example.com",
                User.Role.ADMIN,
                java.util.Collections.emptyList());

        assertEquals("", principal.getPassword());
        assertTrue(principal.isAccountNonExpired());
        assertTrue(principal.isAccountNonLocked());
        assertTrue(principal.isCredentialsNonExpired());
        assertTrue(principal.isEnabled());
    }
}
