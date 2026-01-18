package com.clearwork.backend.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
public class ReactController {

    // Catch-all for React Router - forward all non-API routes to index.html
    @RequestMapping(value = {"/", "/dashboard", "/weekly-summary", "/nudges", "/privacy", "/settings", "/help"})
    public String index() {
        return "forward:/index.html";
    }
}

