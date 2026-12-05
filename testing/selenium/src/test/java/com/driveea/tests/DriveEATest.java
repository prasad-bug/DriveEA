package com.driveea.tests;

import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;
import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
public class DriveEATest extends BaseTest {

    private void navigateToMyDrive() {
        WebElement navMyDrive = wait.until(
                ExpectedConditions.elementToBeClickable(By.cssSelector("[data-testid='nav-my-drive']"))
        );
        navMyDrive.click();
        wait.until(ExpectedConditions.urlContains("/my-drive"));
        wait.until(ExpectedConditions.visibilityOfElementLocated(By.cssSelector("[data-testid='my-drive-page']")));
    }

    private Path createAndUploadTempFile(String prefix) throws Exception {
        String fileName = prefix + System.currentTimeMillis() + ".txt";
        Path tempFile = Files.createTempFile(prefix, ".txt");
        Files.writeString(tempFile, "DriveEA Automated Test Content - " + fileName);
        Path renamedFile = tempFile.resolveSibling(fileName);
        Files.move(tempFile, renamedFile);

        WebElement fileInput = driver.findElement(By.cssSelector("[data-testid='file-upload-input']"));
        fileInput.sendKeys(renamedFile.toAbsolutePath().toString());

        By uploadedItem = By.cssSelector("[data-testid='file-item'][data-filename='" + fileName + "']");
        wait.until(ExpectedConditions.visibilityOfElementLocated(uploadedItem));
        return renamedFile;
    }

    @Test
    @Order(1)
    public void TC_01_validUserLogin() {
        driver.get(BASE_URL + "/login");
        WebElement emailInput = wait.until(ExpectedConditions.visibilityOfElementLocated(By.cssSelector("[data-testid='login-email']")));
        emailInput.sendKeys(TEST_EMAIL);
        driver.findElement(By.cssSelector("[data-testid='login-password']")).sendKeys(TEST_PASSWORD);
        driver.findElement(By.cssSelector("[data-testid='login-submit']")).click();

        wait.until(ExpectedConditions.urlContains("/dashboard"));
        WebElement dashboard = wait.until(ExpectedConditions.visibilityOfElementLocated(By.cssSelector("[data-testid='dashboard-page']")));
        assertTrue(dashboard.isDisplayed(), "Dashboard should be visible after valid login");
    }

    @Test
    @Order(2)
    public void TC_02_fileUpload() throws Exception {
        loginAsTestUser();
        navigateToMyDrive();

        Path uploadedFile = createAndUploadTempFile("selenium-upload-");
        String fileName = uploadedFile.getFileName().toString();
        By uploadedItem = By.cssSelector("[data-testid='file-item'][data-filename='" + fileName + "']");
        WebElement fileCard = wait.until(ExpectedConditions.visibilityOfElementLocated(uploadedItem));
        assertTrue(fileCard.isDisplayed(), "Uploaded file should appear in My Drive");

        Files.deleteIfExists(uploadedFile);
    }

    @Test
    @Order(3)
    public void TC_03_folderCreation() {
        loginAsTestUser();
        String folderName = "SeleniumFolder_" + System.currentTimeMillis();

        WebElement newFolderBtn = wait.until(ExpectedConditions.elementToBeClickable(By.cssSelector("[data-testid='new-folder-btn']")));
        newFolderBtn.click();

        WebElement folderInput = wait.until(ExpectedConditions.visibilityOfElementLocated(By.cssSelector("[data-testid='folder-name-input']")));
        folderInput.sendKeys(folderName);
        driver.findElement(By.cssSelector("[data-testid='create-folder-submit']")).click();
        wait.until(ExpectedConditions.invisibilityOfElementLocated(By.cssSelector("[data-testid='folder-name-input']")));

        navigateToMyDrive();

        By folderLocator = By.cssSelector("[data-testid='folder-item'][data-foldername='" + folderName + "']");
        WebElement folderCard = wait.until(ExpectedConditions.visibilityOfElementLocated(folderLocator));
        assertTrue(folderCard.isDisplayed(), "Newly created folder should appear in My Drive");
    }

    @Test
    @Order(4)
    public void TC_04_fileDownload() throws Exception {
        loginAsTestUser();
        navigateToMyDrive();

        Path uploadedFile = createAndUploadTempFile("selenium-download-");
        String fileName = uploadedFile.getFileName().toString();
        By uploadedItem = By.cssSelector("[data-testid='file-item'][data-filename='" + fileName + "']");
        WebElement fileCard = wait.until(ExpectedConditions.visibilityOfElementLocated(uploadedItem));

        WebElement downloadBtn = fileCard.findElement(By.cssSelector("[data-testid='download-file-btn']"));
        wait.until(ExpectedConditions.elementToBeClickable(downloadBtn)).click();

        boolean downloaded = wait.until(d -> {
            try {
                return Files.list(downloadDir).anyMatch(p -> !p.toString().endsWith(".crdownload"));
            } catch (Exception e) {
                return false;
            }
        });
        assertTrue(downloaded, "File should be downloaded to the temporary download directory");

        Files.deleteIfExists(uploadedFile);
    }

    @Test
    @Order(5)
    public void TC_05_fileDeletion() throws Exception {
        loginAsTestUser();
        navigateToMyDrive();

        Path uploadedFile = createAndUploadTempFile("selenium-delete-");
        String fileName = uploadedFile.getFileName().toString();
        By uploadedItem = By.cssSelector("[data-testid='file-item'][data-filename='" + fileName + "']");
        WebElement fileCard = wait.until(ExpectedConditions.visibilityOfElementLocated(uploadedItem));

        WebElement deleteBtn = fileCard.findElement(By.cssSelector("[data-testid='delete-file-btn']"));
        wait.until(ExpectedConditions.elementToBeClickable(deleteBtn)).click();

        WebElement confirmBtn = wait.until(ExpectedConditions.elementToBeClickable(By.cssSelector("[data-testid='confirm-delete-btn']")));
        confirmBtn.click();

        wait.until(ExpectedConditions.invisibilityOfElementLocated(uploadedItem));
        List<WebElement> remaining = driver.findElements(uploadedItem);
        assertFalse(remaining.size() > 0, "Deleted file should no longer appear in My Drive");

        Files.deleteIfExists(uploadedFile);
    }
}
