package com.pgplatform.modules.mess;

import com.pgplatform.common.exception.ResourceNotFoundException;
import com.pgplatform.modules.mess.dto.*;
import com.pgplatform.modules.property.Property;
import com.pgplatform.modules.property.PropertyRepository;
import com.pgplatform.modules.tenant.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@SuppressWarnings("null")
public class MessService {

    private final FoodMenuRepository foodMenuRepository;
    private final MealOptOutRepository mealOptOutRepository;
    private final PropertyRepository propertyRepository;
    private final TenantRepository tenantRepository;
    private final BedAllocationRepository bedAllocationRepository;

    public MessService(FoodMenuRepository foodMenuRepository,
                       MealOptOutRepository mealOptOutRepository,
                       PropertyRepository propertyRepository,
                       TenantRepository tenantRepository,
                       BedAllocationRepository bedAllocationRepository) {
        this.foodMenuRepository = foodMenuRepository;
        this.mealOptOutRepository = mealOptOutRepository;
        this.propertyRepository = propertyRepository;
        this.tenantRepository = tenantRepository;
        this.bedAllocationRepository = bedAllocationRepository;
    }

    @Transactional(readOnly = true)
    public List<FoodMenuDto> getWeeklyMenu(UUID propertyId) {
        return foodMenuRepository.findByPropertyIdOrderByDayOfWeekAscMealTypeAsc(propertyId)
                .stream()
                .map(this::mapToMenuDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public FoodMenuDto saveFoodMenu(SaveFoodMenuRequest req) {
        Property property = propertyRepository.findById(req.getPropertyId())
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with ID: " + req.getPropertyId()));

        FoodMenu menu = foodMenuRepository
                .findByPropertyIdAndDayOfWeekAndMealType(req.getPropertyId(), req.getDayOfWeek(), req.getMealType())
                .orElseGet(() -> {
                    FoodMenu m = new FoodMenu();
                    m.setProperty(property);
                    m.setDayOfWeek(req.getDayOfWeek());
                    m.setMealType(req.getMealType());
                    return m;
                });

        menu.setTitle(req.getTitle());
        menu.setItemsDescription(req.getItemsDescription());
        menu.setTimings(req.getTimings());
        menu.setCutoffTime(req.getCutoffTime());
        menu.setIsSpecial(req.getIsSpecial() != null ? req.getIsSpecial() : false);

        FoodMenu saved = foodMenuRepository.save(menu);
        return mapToMenuDto(saved);
    }

    @Transactional(readOnly = true)
    public KitchenForecastResponse getKitchenForecast(UUID propertyId, LocalDate date) {
        LocalDate targetDate = (date != null) ? date : LocalDate.now();
        DayOfWeek dayOfWeek = targetDate.getDayOfWeek();

        List<Tenant> activeTenants = tenantRepository.findByPropertyIdOrderByCreatedAtDesc(propertyId)
                .stream()
                .filter(t -> "ACTIVE".equalsIgnoreCase(t.getTenantStatus()))
                .collect(Collectors.toList());
        int activeCount = activeTenants.size();

        List<MealOptOut> allOptOuts = mealOptOutRepository.findByPropertyIdAndMealDate(propertyId, targetDate);

        Map<MealType, List<MealOptOut>> optOutsByMeal = allOptOuts.stream()
                .collect(Collectors.groupingBy(MealOptOut::getMealType));

        Map<MealType, FoodMenu> menusByMeal = foodMenuRepository.findByPropertyIdAndDayOfWeek(propertyId, dayOfWeek)
                .stream()
                .collect(Collectors.toMap(FoodMenu::getMealType, m -> m, (a, b) -> a));

        List<MealForecastDto> mealForecasts = new ArrayList<>();

        for (MealType mt : MealType.values()) {
            FoodMenu menu = menusByMeal.get(mt);
            List<MealOptOut> mealOptOuts = optOutsByMeal.getOrDefault(mt, Collections.emptyList());
            int optOutCount = mealOptOuts.size();
            int expected = Math.max(0, activeCount - optOutCount);

            List<MealOptOutResponse> residentList = mealOptOuts.stream()
                    .map(this::mapToOptOutResponse)
                    .collect(Collectors.toList());

            MealForecastDto forecast = new MealForecastDto();
            forecast.setMealType(mt);
            forecast.setMenuTitle(menu != null ? menu.getTitle() : "Standard PG " + mt.name());
            forecast.setItemsDescription(menu != null ? menu.getItemsDescription() : "Daily scheduled meal");
            forecast.setTimings(menu != null ? menu.getTimings() : getDefaultTimings(mt));
            forecast.setCutoffTime(menu != null ? menu.getCutoffTime() : getDefaultCutoff(mt));
            forecast.setIsSpecial(menu != null && Boolean.TRUE.equals(menu.getIsSpecial()));
            forecast.setTotalEligible(activeCount);
            forecast.setOptOutCount(optOutCount);
            forecast.setExpectedHeadcount(expected);
            forecast.setOptedOutResidents(residentList);

            mealForecasts.add(forecast);
        }

        KitchenForecastResponse res = new KitchenForecastResponse();
        res.setPropertyId(propertyId);
        res.setDate(targetDate);
        res.setDayOfWeek(dayOfWeek);
        res.setActiveResidentsCount(activeCount);
        res.setTotalOptOutsToday(allOptOuts.size());
        res.setMeals(mealForecasts);

        return res;
    }

    @Transactional
    public MealOptOutResponse recordOptOut(MealOptOutRequest req) {
        if (mealOptOutRepository.existsByPropertyIdAndTenantIdAndMealDateAndMealType(
                req.getPropertyId(), req.getTenantId(), req.getMealDate(), req.getMealType())) {
            throw new IllegalArgumentException("Tenant is already opted out of this meal on " + req.getMealDate());
        }

        Property property = propertyRepository.findById(req.getPropertyId())
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with ID: " + req.getPropertyId()));

        Tenant tenant = tenantRepository.findById(req.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found with ID: " + req.getTenantId()));

        MealOptOut optOut = new MealOptOut(
                property,
                tenant,
                req.getMealDate(),
                req.getMealType(),
                req.getReason() != null ? req.getReason() : "Eating outside"
        );

        MealOptOut saved = mealOptOutRepository.save(optOut);
        return mapToOptOutResponse(saved);
    }

    @Transactional
    public void cancelOptOut(UUID optOutId) {
        if (!mealOptOutRepository.existsById(optOutId)) {
            throw new ResourceNotFoundException("Opt-out record not found with ID: " + optOutId);
        }
        mealOptOutRepository.deleteById(optOutId);
    }

    @Transactional(readOnly = true)
    public List<MealOptOutResponse> getOptOuts(UUID propertyId, LocalDate date) {
        LocalDate targetDate = (date != null) ? date : LocalDate.now();
        return mealOptOutRepository.findByPropertyIdAndMealDate(propertyId, targetDate)
                .stream()
                .map(this::mapToOptOutResponse)
                .collect(Collectors.toList());
    }

    private FoodMenuDto mapToMenuDto(FoodMenu m) {
        return new FoodMenuDto(
                m.getId(),
                m.getProperty().getId(),
                m.getDayOfWeek(),
                m.getMealType(),
                m.getTitle(),
                m.getItemsDescription(),
                m.getTimings(),
                m.getCutoffTime(),
                m.getIsSpecial()
        );
    }

    private MealOptOutResponse mapToOptOutResponse(MealOptOut o) {
        String roomNumber = null;
        String bedCode = null;

        var allocationOpt = bedAllocationRepository.findByTenantIdAndIsActiveTrue(o.getTenant().getId());
        if (allocationOpt.isPresent()) {
            var alloc = allocationOpt.get();
            if (alloc.getBed() != null) {
                bedCode = alloc.getBed().getBedCode();
                if (alloc.getBed().getRoom() != null) {
                    roomNumber = alloc.getBed().getRoom().getRoomNumber();
                }
            }
        }

        return new MealOptOutResponse(
                o.getId(),
                o.getProperty().getId(),
                o.getTenant().getId(),
                o.getTenant().getFullName(),
                roomNumber,
                bedCode,
                o.getMealDate(),
                o.getMealType(),
                o.getReason(),
                o.getOptedOutAt()
        );
    }

    private String getDefaultTimings(MealType type) {
        return switch (type) {
            case BREAKFAST -> "07:30 AM - 10:00 AM";
            case LUNCH -> "12:30 PM - 02:30 PM";
            case SNACKS -> "05:00 PM - 06:30 PM";
            case DINNER -> "08:00 PM - 10:15 PM";
        };
    }

    private String getDefaultCutoff(MealType type) {
        return switch (type) {
            case BREAKFAST -> "10:00 PM (Previous Night)";
            case LUNCH -> "08:30 AM";
            case SNACKS -> "03:00 PM";
            case DINNER -> "05:00 PM";
        };
    }
}
