package com.flowops.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.flowops.entity.ActivityLog;
import com.flowops.entity.Organization;
import com.flowops.entity.User;
import com.flowops.repository.ActivityLogRepository;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Proxy;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class ActivityLogServiceTest {

    @Test
    void logActivityEscapesSpecialCharactersIntoValidJson() throws Exception {
        List<ActivityLog> saved = new ArrayList<>();
        ActivityLogRepository repo = (ActivityLogRepository) Proxy.newProxyInstance(
                ActivityLogRepository.class.getClassLoader(),
                new Class<?>[]{ActivityLogRepository.class},
                (proxy, method, args) -> {
                    if ("save".equals(method.getName()) && args != null && args.length == 1) {
                        ActivityLog log = (ActivityLog) args[0];
                        saved.add(log);
                        return log;
                    }
                    return null;
                });

        ObjectMapper mapper = new ObjectMapper();
        ActivityLogService service = new ActivityLogService(repo, mapper);

        Organization org = Organization.builder().id(UUID.randomUUID()).name("Org").slug("org").build();
        User user = User.builder().id(UUID.randomUUID()).organization(org).email("a@b.com").fullName("A").role(User.Role.ADMIN).build();

        String tricky = "Line1\nLine2 with \"quotes\" and \\backslash\\";
        service.logActivity(org, user, "TASK", UUID.randomUUID(), "TASK_CREATED", tricky);

        assertEquals(1, saved.size());
        String json = saved.get(0).getDetails();
        assertEquals(tricky, mapper.readTree(json).get("message").asText());
    }
}
