package kz.internhub.config;

import kz.internhub.service.UserService;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/** Creates the admin account from ADMIN_EMAIL and ADMIN_PASSWORD on startup if it is missing. */
@Component
public class AdminInitializer implements ApplicationRunner {

    private final UserService userService;
    private final AppProperties properties;

    public AdminInitializer(UserService userService, AppProperties properties) {
        this.userService = userService;
        this.properties = properties;
    }

    @Override
    public void run(ApplicationArguments args) {
        AppProperties.Admin admin = properties.admin();
        userService.createAdminIfMissing(admin.fullName(), admin.email(), admin.password());
    }
}
