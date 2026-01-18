package com.clearwork.backend.controller;

import com.clearwork.backend.service.NudgeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "http://localhost:3000")
@RequestMapping("/api")
public class NudgeController {

    @Autowired
    private NudgeService nudgeService;

    @GetMapping("/nudges/{userId}")
    public List<Map<String, Object>> getNudges(@PathVariable Long userId) {
        return nudgeService.generateNudges(userId);
    }
}

