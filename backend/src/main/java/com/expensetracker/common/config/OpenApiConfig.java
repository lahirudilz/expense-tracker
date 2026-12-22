package com.expensetracker.common.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI expenseTrackerOpenAPI(@Value("${app.version:0.1.0-SNAPSHOT}") String appVersion) {
        return new OpenAPI()
                .info(new Info()
                        .title("Expense Tracker API")
                        .description("Personal Expense Tracker REST API (v1)")
                        .version(appVersion));
    }
}
