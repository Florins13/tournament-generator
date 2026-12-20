package com.tournament.legumes;

import com.tournament.base.BaseEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;

import java.math.BigDecimal;


@Entity
@Table(name = "legumes")
public class Legume extends BaseEntity {

    private String name;
    private String description;
    private BigDecimal price;

    @Enumerated(EnumType.STRING)
    private LegumeType legumeType;

    public Legume(){}
    public Legume(String name, String description, BigDecimal price, LegumeType legumeType) {
        this.name = name;
        this.description = description;
        this.price = price;
        this.legumeType = legumeType;
    }

    public String getName() {
        return name;
    }
    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public LegumeType getLegumeType() {
        return legumeType;
    }

    public void setLegumeType(LegumeType legumeType) {
        this.legumeType = legumeType;
    }
}
