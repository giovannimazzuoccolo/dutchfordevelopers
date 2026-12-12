<template>
    <SharedContainer>
        <UIBlogWrapper>
            <UITitle as="h1" blue="policy" orange="Privacy" />

            <div class="flex items-center flex-col">
                <UIArticleBlock>
                    At Dutch for Developers, I take your privacy seriously and am committed to
                    complying with the GDPR regulations. As the sole developer of this project, I
                    understand the importance of keeping your personal information safe.
                </UIArticleBlock>
                <UIArticleBlock>
                    If you choose to log in using your social media accounts, your email address
                    will be stored in clear text in our database.
                    <strong
                        >This information will be used solely for authentication purposes and will
                        not be shared with any third party.</strong
                    >
                </UIArticleBlock>
                <UIArticleBlock>
                    I will take all necessary measures to ensure that your personal information is
                    secure and protected, including regularly monitoring and updating security
                    protocols. If you have any concerns or questions about the use of your personal
                    information, please do not hesitate to contact me.
                </UIArticleBlock>
                <UIArticleBlock>
                    <strong>Website analytics.</strong> This website uses Umami Analytics
                    (cloud.umami.is) to collect aggregate, anonymous pageview statistics, such as
                    which lessons and games are visited. Umami does not set cookies, does not use
                    persistent identifiers or fingerprinting, and does not store visitor IP
                    addresses in its analytics records, so no consent banner is used for it. No
                    analytics data is sold or shared for marketing.
                </UIArticleBlock>
            </div>
        </UIBlogWrapper>
    </SharedContainer>
</template>
<script setup lang="ts"></script>
