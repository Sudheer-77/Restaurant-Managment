
package com.project.RestaurentManagment.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "fooditems")
@Getter
@Setter
public class FoodItems {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String name;

    private Double price;

    // Food category: Breakfast, Biryani, Rice, etc.
    private String category;

    // Many food items can belong to one restaurant
    @ManyToOne
    @JoinColumn(name = "restaurent_id", referencedColumnName = "id")
    private Restaurent restaurent;
}
