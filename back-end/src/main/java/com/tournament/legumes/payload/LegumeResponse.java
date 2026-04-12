package com.tournament.legumes.payload;

import com.tournament.legumes.LegumeType;

import java.math.BigDecimal;

public record LegumeResponse(Long id, String name, String description, BigDecimal price, LegumeType legumeType) {
}
