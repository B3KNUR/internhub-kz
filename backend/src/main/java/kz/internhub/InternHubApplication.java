package kz.internhub;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class InternHubApplication {

    public static void main(String[] args) {
        SpringApplication.run(InternHubApplication.class, args);
    }
}
